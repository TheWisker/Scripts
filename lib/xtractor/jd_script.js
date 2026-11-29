// <====================================>
//
//        ██╗██████╗ ██╗    ██╗██████╗
//        ██║██╔══██╗██║    ██║██╔══██╗
//        ██║██║  ██║██║ █╗ ██║██║  ██║
//   ██   ██║██║  ██║██║███╗██║██║  ██║
//   ╚█████╔╝██████╔╝╚███╔███╔╝██████╔╝
//   ╚════╝ ╚═════╝  ╚══╝╚══╝ ╚═════╝
//
// <====================================>
//          @Author: TheWisker
// <====================================>
//         JDownloader Watchdog
// <====================================>
//       Auto-Retry with Xtractor
// <====================================>
//  [Configuration] JdWd:
// <====================================>
// Path to the main xtractor bash script
// <====================================>
const XTRACTOR_BIN = "/usr/local/bin/xtractor";
// <====================================>
//  [Sequential] JdWd:
// <====================================>
//  Get all links in the download list
// <====================================>
const links = getAllDownloadLinks();
// <====================================>
//  Loop trough all links
// <====================================>
for (let i = 0; i < links.length; i++) {
    let link = links[i];
    // <=============================================================>
    //  Skip if Already Disabled
    // <=============================================================>
    if (!link.isEnabled()) continue;
    // <=============================================================>
    //  Check Link Status
    // <=============================================================>
    let status = link.getFinalLinkStatus();
    // <=============================================================>
    if ((!status) || (status.toString() != "OFFLINE" && status.toString() != "FAILED" && status.toString() != "PLUGIN_DEFECT")) continue;
    // <=============================================================>
    //  Parse Comment for Xtractor Metadata
    // <=============================================================>
    //  > Expected Format: "Xtractor_<PROFILE> | <RAW_LINK>"
    // <=============================================================>
    let comment = link.getComment();
    let failedUrl = link.getUrl();
    let profile = null;
    // <=============================================================>
    //  Extract Profile using Regex
    // <=============================================================>
    let match = comment ? comment.match(/^Xtractor_(.+?) \|/) : null;
    // <=============================================================>
    if (match && match[1]) {
        profile = match[1];
        // <=========================================================>
        //  Execute Recovery
        // <=========================================================>
        //  > Calls: xtractor <PROFILE> --retry <FAILED_URL>
        // <=========================================================>
        (function(currentLink, currentProfile, currentUrl) {
            callAsync(
                function(exitCode, _, _) {
                    if (exitCode == 0) {
                        // <=========================================>
                        //  [SUCCESS] Link recovered and re-queued
                        // <=========================================>
                        log("[Watchdog] Recovered: " + currentLink.getName());
                        currentLink.remove();
                    } else {
                        // <=========================================>
                        //  [FAIL] Script execution failed
                        // <=========================================>
                        log("[Watchdog] Script Failed (Exit " + exitCode + "). Disabling: " + currentLink.getName());
                        currentLink.setEnabled(false);
                    }
                },
                "/bin/bash",
                XTRACTOR_BIN,
                currentProfile,
                "--retry",
                currentUrl
            );
        })(link, profile, failedUrl);

    } else {
        // <=========================================================>
        //  Malformed metadata
        // <=========================================================>
        //  Disable to stop Watchdog from processing it again
        // <=========================================================>
        log("[Watchdog] Failed link without Xtractor metadata. Disabling: " + link.getName());
        link.setEnabled(false);
    }
}
// <====================================>
