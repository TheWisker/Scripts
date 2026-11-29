#!/usr/bin/env node
// <=====================================================================>
//   ██╗  ██╗████████╗██████╗  █████╗  ██████╗████████╗ ██████╗ ██████╗
//   ╚██╗██╔╝╚══██╔══╝██╔══██╗██╔══██╗██╔════╝╚══██╔══╝██╔═══██╗██╔══██╗
//    ╚███╔╝    ██║   ██████╔╝███████║██║        ██║   ██║   ██║██████╔╝
//    ██╔██╗    ██║   ██╔══██╗██╔══██║██║        ██║   ██║   ██║██╔══██╗
//   ██╔╝ ██╗   ██║   ██║  ██║██║  ██║╚██████╗   ██║   ╚██████╔╝██║  ██║
//   ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝
// <=====================================================================>
//                          @Author: TheWisker
// <=====================================================================>
//          NodeJS Engine for Smart Video Extraction (Puppeteer)
// <=====================================================================>
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const AdblockerPlugin = require('puppeteer-extra-plugin-adblocker');
const fs = require('fs');
// <=====================================================================>
//  [Configuration] Plugins (Exact Original Setup)
// <=====================================================================>
const stealth = StealthPlugin();
stealth.enabledEvasions.delete('user-agent-override'); // Let system browser handle UA
puppeteer.use(stealth);
puppeteer.use(AdblockerPlugin({ blockTrackers: true }));
// <=====================================================================>
//  [Helpers] System Browser & Utils
// <=====================================================================>
const getSystemBrowser = () => {
    const paths = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/brave-browser'];
    for (const p of paths) if (fs.existsSync(p)) return p;
    return null;
};
const sleep = (min, max) => new Promise(r => setTimeout(r, Math.floor(Math.random() * (max - min + 1)) + min));
const log = (msg) => console.error(`[JS] ${msg}`);
const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
];
// <=====================================================================>
//  [Async] Main Logic
// <=====================================================================>
(async () => {
    const targetUrl = process.argv[2];
    const blacklistPattern = process.argv[3];
    const qualitySelector = process.argv[4];
    const userDataDir = process.argv[5]; // Persistence path
    if (!targetUrl) process.exit(1);

    let browser = null;
    try {
        // <=================================================================>
        //  Launch Setup (System Browser + Persistence)
        // <=================================================================>
        const systemBrowserPath = getSystemBrowser();
        if (systemBrowserPath) log(`Using System Browser: ${systemBrowserPath}`);

        // Random start delay (Anti-bot)
        const startDelay = Math.floor(Math.random() * 2000) + 1000;
        await sleep(1000, startDelay);

        browser = await puppeteer.launch({
            headless: "false",
            executablePath: systemBrowserPath || undefined,
            userDataDir: userDataDir, // Stores cookies/cache/localstorage
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--window-size=1920,1080',
                '--disable-popup-blocking',
                '--disable-dev-shm-usage',
                '--autoplay-policy=no-user-gesture-required',
                '--disable-blink-features=AutomationControlled' // Essential for Cloudflare
            ]
        });

        // <=================================================================>
        //  Page & Sniffer Setup
        // <=================================================================>
        const page = await browser.newPage();
        const mainPageTargetId = page.target()._targetId;

        // Passive Network Sniffer
        let detectedRealUrl = null;
        page.on('response', response => {
            const resUrl = response.url();
            const status = response.status();
            const contentType = response.headers()['content-type'] || '';

            // Check for media streams or files
            if ((contentType.startsWith('video/') || contentType.includes('application/x-mpegURL') || resUrl.match(/\.(mp4|m3u8|mkv|avi|mov)$/i)) && (status === 200 || status === 206)) {
                let isBlacklisted = false;
                if (blacklistPattern) {
                    try { if (new RegExp(blacklistPattern, 'i').test(resUrl)) isBlacklisted = true; } catch(e) {}
                }
                if (!isBlacklisted) detectedRealUrl = resUrl;
            }
        });

        // Original Aggressive Popup Killer
        browser.on('targetcreated', async (target) => {
            try {
                if (target.type() === 'page' && target._targetId !== mainPageTargetId) {
                    const newPage = await target.page();
                    if (newPage) {
                        await sleep(500, 1000);
                        if (!newPage.isClosed()) await newPage.close();
                    }
                }
            } catch (err) {}
        });

        // <=================================================================>
        //  Navigation
        // <=================================================================>
        // Randomize User Agent just in case, though system browser usually handles this well
        const randomUA = userAgents[Math.floor(Math.random() * userAgents.length)];
        await page.setUserAgent(randomUA);
        await page.setViewport({ width: 1920, height: 1080 });

        try {
            await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
        } catch (navError) { log(`Nav Error: ${navError.message}`); }

        // <=================================================================>
        //  Simple Cloudflare Handling (Wait & Retry)
        // <=================================================================>
        let pageTitle = await page.title();
        log(`Page Title: "${pageTitle}"`);
        if (pageTitle === "Just a moment..." || pageTitle === "DDOS-GUARD") {
            log("Cloudflare detected. Waiting for redirect...");
            try {
                // Wait up to 20s for the persistent cookie to work its magic
                await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 20000 });
                pageTitle = await page.title();
                log(`New Title: "${pageTitle}"`);
            } catch(e) { log("Wait timed out. Proceeding check..."); }
        }

        // <=================================================================>
        //  Video Detection (Robust + Original Logic)
        // <=================================================================>
        const findVideo = async () => {
            return await page.evaluateHandle(() => {
                function queryDeep(root) {
                    let v = root.querySelector('video');
                    if (v) return v;
                    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null, false);
                    while (walker.nextNode()) {
                        const node = walker.currentNode;
                        if (node.shadowRoot) {
                            v = queryDeep(node.shadowRoot);
                            if (v) return v;
                        }
                    }
                    return null;
                }
                return queryDeep(document.body);
            });
        };

        let videoHandle = await findVideo();
        if (!videoHandle.asElement()) {
            // Wait for late injection (Anti-bot delay)
            await sleep(2000, 4000);
            try { await page.waitForSelector('video', { timeout: 10000 }); } catch(e) {}
            videoHandle = await findVideo();
        }

        const videoElement = videoHandle.asElement();
        let currentSrc = null;
        if (videoElement) {
            currentSrc = await page.evaluate(v => v.currentSrc || v.src, videoElement);
        } else {
            log("WARNING: No video tag found. Trying blind click.");
        }

        // <=================================================================>
        //  Quality Upgrade (If selector provided)
        // <=================================================================>
            if (videoElement && qualitySelector) {
                try {
                    // 1. Wait for the element to exist in the DOM (visible or not)
                    const qBtn = await page.waitForSelector(qualitySelector, { visible: false, timeout: 5000 });
                    if (qBtn) {
                        await sleep(500, 1000);
                        // 2. FIX: Inject JS to click the element directly
                        // This bypasses Puppeteer's visibility and overlay checks
                        await page.evaluate(el => el.click(), qBtn);
                        // Wait for the video source to change
                        await page.waitForFunction(
                            (v, old) => (v.currentSrc || v.src) !== old,
                            { timeout: 8000 },
                            videoElement,
                            currentSrc
                        ).catch(() => {});
                        currentSrc = await page.evaluate(v => v.currentSrc || v.src, videoElement);
                        log("[UPGRADED] Quality selector clicked via JS injection.");
                    }
                } catch (e) {
                    log(`[Quality Upgrade Error] ${e.message}`);
                }
            }

        // <=================================================================>
        //  Interaction (Play & Click - From Original)
        // <=================================================================>
        if (videoElement) {
            try {
                // Force play via JS
                await page.evaluate(v => { v.muted = true; v.play().catch(() => {}); }, videoElement);
                await sleep(500, 1000);
                // Physical click on element
                const box = await videoElement.boundingBox();
                if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
            } catch(e) {}
        } else {
            try {
                // Blind click on center (Fallback)
                const viewport = page.viewport();
                await page.mouse.click(viewport.width / 2, viewport.height / 2);
            } catch(e) {}
        }

        // Wait for network buffer (Original logic)
        await sleep(3000, 6000);

        // <=================================================================>
        //  Result Processing
        // <=================================================================>
        let finalUrl = detectedRealUrl || currentSrc;

        // Fallback: Head Request (If sniffer failed or src is obfuscated)
        if (!finalUrl && currentSrc) {
            try {
                const resolved = await page.evaluate(async (u) => {
                    try { return (await fetch(u, { method: 'HEAD' })).url; } catch(e) { return null; }
                }, currentSrc);
                if (resolved) finalUrl = resolved;
            } catch(e) {}
        }

        // Blacklist Check
        if (finalUrl && blacklistPattern) {
            if (new RegExp(blacklistPattern, 'i').test(finalUrl)) {
                log(`Blacklist match: ${finalUrl}`);
                process.exit(2);
            }
        }

        // Output
        if (finalUrl) {
            process.stdout.write(finalUrl);
            process.exit(0);
        } else {
            process.exit(1);
        }

    } catch (e) {
        log(`Error: ${e.message}`);
        process.exit(1);
    } finally {
        if (browser) await browser.close();
    }
})();
// <=====================================================================>