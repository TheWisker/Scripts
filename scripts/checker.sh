#!/bin/bash
# <==========================================================>

#    ██████╗██╗  ██╗███████╗ ██████╗██╗  ██╗███████╗██████╗
#   ██╔════╝██║  ██║██╔════╝██╔════╝██║ ██╔╝██╔════╝██╔══██╗
#   ██║     ███████║█████╗  ██║     █████╔╝ █████╗  ██████╔╝
#   ██║     ██╔══██║██╔══╝  ██║     ██╔═██╗ ██╔══╝  ██╔══██╗
#   ╚██████╗██║  ██║███████╗╚██████╗██║  ██╗███████╗██║  ██║
#    ╚═════╝╚═╝  ╚═╝╚══════╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝

# <==========================================================>
#                     @Author: TheWisker
# <==========================================================>
#        Validates bash syntax for scripts in a folder
# <==========================================================>
#  [Imports] Input/Output & Utils:
# <==========================================================>
source "$(dirname "${BASH_SOURCE[0]}")"'/../lib/inout'
source "$(dirname "${BASH_SOURCE[0]}")"'/../lib/utils'
# <==========================================================>
#  [Variables] Paths:
# <==========================================================>
#  Directory with binaries
# <==========================================================>
BIN_DIR="$(dirname "${BASH_SOURCE[0]}")/../bin"
# <==========================================================>
#  Target directory to validate
# <==========================================================>
TARGET_DIR="${1:-"$BIN_DIR"}"
# <==========================================================>
#  [Functional] Syntax Check:
# <==========================================================>
#  Parse all files in target directory with bash -n
# <==========================================================>
check_syntax() {
    local target_dir="$1"
    local errors=0

    # Check if target directory exists
    if [[ ! -d "$target_dir" ]]; then
        output 'Target directory '"${target_dir}"' does not exist!' RED
        return 1
    fi

    output 'Checking bash syntax in '"${target_dir}"'...' PURPLE

    # Loop through files in target directory
    for file in "$target_dir"/*; do
        local filename="$(basename "$file")"

        # Skip if not a regular file
        [[ -f "$file" ]] || continue

        # Skip non-bash files (e.g. python/js helpers or extensionless libs without bash shebang)
        local shebang
        read -r shebang < "$file"
        if [[ "$shebang" =~ ^#! ]] && [[ "$shebang" != *bash* && "$shebang" != */sh* ]]; then
            continue
        fi

        output '> Checking '"${filename}"'...' CYAN ! !

        # Check syntax without executing
        local err_out
        if err_out="$(bash -n "$file" 2>&1)"; then
            output ' [OK]' GREEN !
        else
            output ' [FAIL]' RED !
            output "\n${err_out}" YELLOW !
            errors=$((errors + 1))
        fi

        output '' OFF !
    done

    # Report final status
    if [[ "$errors" -eq 0 ]]; then
        output 'All scripts parsed successfully!' GREEN
        return 0
    else
        output 'Found '"${errors}"' syntax error(s).' RED
        return 1
    fi
}
# <==========================================================>
#  [Sequential] Execution:
# <==========================================================>
check_syntax "$TARGET_DIR" || _exit 1
# <==========================================================>
_exit 0
# <==========================================================>