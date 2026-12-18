#!/bin/bash
# <======================================================>

#   ██████╗ ███████╗██╗   ██╗██████╗ ██╗   ██╗███╗   ██╗
#   ██╔══██╗██╔════╝██║   ██║██╔══██╗██║   ██║████╗  ██║
#   ██║  ██║█████╗  ██║   ██║██████╔╝██║   ██║██╔██╗ ██║
#   ██║  ██║██╔══╝  ╚██╗ ██╔╝██╔══██╗██║   ██║██║╚██╗██║
#   ██████╔╝███████╗ ╚████╔╝ ██║  ██║╚██████╔╝██║ ╚████║
#   ╚═════╝ ╚══════╝  ╚═══╝  ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝

# <======================================================>
#                  @Author: TheWisker
# <======================================================>
#     Development runner for testing scripts safely
# <======================================================>
#  [Imports] Input/Output & Utils:
# <======================================================>
source "$(dirname "${BASH_SOURCE[0]}")/../lib/inout"
source "$(dirname "${BASH_SOURCE[0]}")/../lib/utils"
# <======================================================>
#  [Variables] Paths & Mocks:
# <======================================================>
#  Directory with binaries
# <======================================================>
BIN_DIR="$(dirname "${BASH_SOURCE[0]}")/../bin"
# <======================================================>
#  Directory with libraries
# <======================================================>
LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../lib" && pwd)"
# <======================================================>
#  List of commands to mock (dangerous or with side-effects)
# <======================================================>
MOCK_CMDS=(
    "sudo" "pacman" "paru" "systemctl" "journalctl" "loginctl"
    "systemd-run" "systemd-inhibit" "systemd-cat" "systemd-escape"
    "systemd-tmpfiles" "picom" "xset" "pgrep" "pkill" "gamemoderun"
    "mangohud" "git" "chown" "chmod" "find" "rm" "cp" "mkdir"
    "ln" "mv" "touch" "yt-dlp" "ffmpeg" "unison" "mount" "umount"
    "xdotool" "kill" "wait" "bluetoothctl" "networkctl" "resolvectl"
    "iwctl" "ip" "ss" "notmuch" "fc-cache" "flatpak" "snap" "xrandr" "xinput"
    "ping" "freshclam" "gityank" "hostnamectl" "mkinitcpio" "grub-mkconfig"
    "efibootmgr" "btrfs" "fsck.exfat" "smartctl" "xkill" "croc" "httrack"
    "khard" "bandwhich" "prettyping" "traceroute" "identify" "convert"
)
# <======================================================>
#  [Functional] DevRun:
# <======================================================>
#  Mock a command to just print and return success
# <======================================================>
mock_command() {
    local cmd="$1"
    eval "function ${cmd}() { output \"[MOCK] <${cmd}> \$*\" YELLOW; return 0; }"
}
# <======================================================>
#  Setup the environment with mocks
# <======================================================>
setup_mocks() {
    output "~ Setting up mocks for external binaries..." PURPLE
    # Loop trough mock commands
    for cmd in "${MOCK_CMDS[@]}"; do
        mock_command "$cmd"
    done
    output "# Mocks active. System is safe." GREEN
}
# <======================================================>
#  Prepare script content, fixing dependecy sourcings
# <======================================================>
prepare_script() {
    local file="$1"
    local content
    # Read file content
    content="$(cat "$file")"
    # Make all paths pointing to libs absolute to local LIB_DIR
    content="${content//\/usr\/local\/lib\//${LIB_DIR}/}"
    content="${content//\.\.\/lib\//${LIB_DIR}/}"
    printf '%s' "$content"
}
# <======================================================>
#  [Sequential] DevRun:
# <======================================================>
#  Check if bin directory exists
# <======================================================>
[[ -d "$BIN_DIR" ]] || { output "Directory 'bin' not found!" RED; exit 1; }
# <======================================================>
#  List scripts in bin directory
# <======================================================>
options=()
scripts=($BIN_DIR/*)
for s in "${scripts[@]}"; do
    options+=("$(basename "$s")")
done
# <======================================================>
#  Menu Loop
# <======================================================>
output "Select a script to test (Dry Run):" BLUE !
select opt in "${options[@]}" "Exit"; do
    case "$opt" in
        "") output "Invalid option!" RED;;
        "Exit") output "" OFF ! && _exit 0;;
        *)
            output "\nSelected: $opt" CYAN
            # Ask for arguments
            input args "Enter arguments for the script (optional): " BLUE !
            # Ask for mocks
            input mocks "Enable mocks? [Y/n]: " BLUE !
            # Prepare execution
            [[ "${mocks,,}" != "n" ]] && setup_mocks
            # Last print and pause to read
            [[ "${mocks,,}" != "n" ]] && output "Will be executing '$opt' in safe mode..." PURPLE
            [[ "${mocks,,}" == "n" ]] && output "Will be executing '$opt' in unsafe mode..." PURPLE
            pause && clear
            # Inject dependencies
            script_content="$(prepare_script "${BIN_DIR}/${opt}")"
            # Create a temporary file to run the script
            # This ensures $0 is set correctly for scripts that parse themselves
            # We create it here to ensure it's executable (fix for noexec)
            temp_script="$(mktemp -p .)"
            trap "/usr/bin/rm \"$temp_script\"" EXIT
            # Use printf to avoid interpreting backslashes
            printf '%s' "$script_content" > "$temp_script"
            /usr/bin/chmod +x "$temp_script"
            # Execute in a subshell with arguments
            (
                # Export output as its used in mocks
                export -f output
                # Exporting mocks
                if [[ "${mocks,,}" != "n" ]]; then
                    for cmd in "${MOCK_CMDS[@]}"; do
                        export -f "$cmd"
                    done
                fi
                # Run with bash to bypass noexec and eval to parse quoted args
                eval "bash \"$temp_script\" $args"
            )
            output "Execution finished." GREEN
            break
        ;;
    esac
done
# <======================================================>
_exit 0
# <======================================================>