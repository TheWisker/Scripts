#!/bin/bash
# <===========================================================>

#   ███████╗██╗   ██╗███╗   ███╗██╗     ██╗███╗   ██╗██╗  ██╗
#   ██╔════╝╚██╗ ██╔╝████╗ ████║██║     ██║████╗  ██║██║ ██╔╝
#   ███████╗ ╚████╔╝ ██╔████╔██║██║     ██║██╔██╗ ██║█████╔╝
#   ╚════██║  ╚██╔╝  ██║╚██╔╝██║██║     ██║██║╚██╗██║██╔═██╗
#   ███████║   ██║   ██║ ╚═╝ ██║███████╗██║██║ ╚████║██║  ██╗
#   ╚══════╝   ╚═╝   ╚═╝     ╚═╝╚══════╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝

# <===========================================================>
#                      @Author: TheWisker
# <===========================================================>
#           Symlinks scripts and libs to /usr/local
# <===========================================================>
#  [Imports] Input/Output & Utils:
# <===========================================================>
source "$(dirname "${BASH_SOURCE[0]}")/../lib/inout"
source "$(dirname "${BASH_SOURCE[0]}")/../lib/utils"
# <===========================================================>
#  [Variables] Paths:
# <===========================================================>
BIN_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")/../bin" && pwd)"
LIB_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")/../lib" && pwd)"
DEST_BIN="/usr/local/bin"
DEST_LIB="/usr/local/lib"
# <===========================================================>
#  [Functional] Symlink:
# <===========================================================>
#  Link files from source to destination
# <===========================================================>
link_files() {
    local src_dir="$1" dest_dir="$2" type="$3"
    # Check if source directory exists
    if [[ ! -d "$src_dir" ]]; then
        output "Source directory '${src_dir}' does not exist!" RED
        return 1
    fi
    # Create destination directory if it doesn't exist
    if [[ ! -d "$dest_dir" ]]; then
        output "Creating directory '${dest_dir}'..." BLUE
        sudo mkdir -p "$dest_dir"
    fi
    output "Symlinking ${type} to '${dest_dir}'..." PURPLE
    # Loop through files in source directory
    for file in "$src_dir"/*; do
        local filename="$(basename "$file")"
        local target="${dest_dir}/${filename}"
        # Skip if not a file
        [[ -f "$file" ]] || continue
        # Link the file
        output "> Linking '${filename}'..." CYAN ! !
        if sudo ln -sf "$file" "$target"; then
            output " [OK]" GREEN !
        else
            output " [FAIL]" RED !
        fi
        # Make executable if it is a binary script
        if [[ "$type" == "binaries" ]]; then
            output "> Setting +x permission for '${filename}'..." CYAN ! !
            if sudo chmod +x "$file"; then
                output " [OK]" GREEN !
            else
                output " [FAIL]" RED !
            fi
        fi
        output "" OFF !
    done
}
# <===========================================================>
#  [Sequential] Symlink:
# <===========================================================>
#  Start sudo keepalive process
# <===========================================================>
sudo_keepalive || _exit 1
# <===========================================================>
#  Link binaries
# <===========================================================>
link_files "$BIN_PATH" "$DEST_BIN" "binaries"
# <===========================================================>
#  Link libraries
# <===========================================================>
link_files "$LIB_PATH" "$DEST_LIB" "libraries"
# <===========================================================>
link_files "${LIB_PATH}/xtractor" "${DEST_LIB}/xtractor" "Xtractor tools"
# <===========================================================>
output "Symlink operation finished successfully!" GREEN
# <===========================================================>
_exit 0
# <===========================================================>