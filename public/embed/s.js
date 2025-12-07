async function verifySection(comment_section_id, website_id, currentUrl, title) {
    let verify_section_response;

    try {
        const response = await fetch("https://api.yaply.chat/api/comment_section/verify_section", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                comment_section_id: decodeURIComponent(comment_section_id),
                website_id: website_id,
                url: currentUrl,
                title: title
            })
        });

        verify_section_response = await response.json();
    } catch (e) {
        console.error("Error verifying section:", e);
        return;
    }

    console.log("Verify section response:", verify_section_response);
    console.log("Verify section response data:", verify_section_response.data);
    console.log("Verify section response data website:", verify_section_response.data?.website);
    console.log("Verify section response data website theme:", verify_section_response.data?.website?.theme);

    return verify_section_response.data.website.theme;
}


(function () {
    const yaplyInstances = [];

    class Yaply {
        constructor(containerId) {
            this.iframe = null;
            this.currentTheme = "white";
            this.lastInitOptions = null;
            this.containerId = containerId;
            this._messageListener = this._handleMessage.bind(this);
            window.addEventListener("message", this._messageListener);

            yaplyInstances.push(this);
        }

        /// IMPORTANT !!!!!!

        // BEFORE EMBEDDING THE URL WE NEED TO CREATE OR FETCH THE COMMENT SECTION VIA THE API ENDPOINT

        async init({ website_id, url, unique_identicator, theme = "white", title = null }) {
            if (!website_id) {
                console.error("Yaply: website_id is required.");
                return;
            }

            const container = document.getElementById(this.containerId);
            if (!container) {
                console.error(`Yaply: No element with ID '${this.containerId}' found.`);
                return;
            }

            if (!title) {
                title = document.title; // take title from the current page
            } else {
                // trim extra spaces
                title = title.trim();

                // if it's longer than 50, cut it down
                if (title.length > 50) {
                    title = title.slice(0, 50);
                    console.warn("Yaply: Comment section title was too long and has been truncated to 50 characters.");
                }

                // check for invalid characters
                title = title.replace(/:/g, "-");

                if (!/^[A-Za-z0-9\-\$\!\@\#\%\^\&\*\(\)\[\]\{\}\s]+$/.test(title)) {
                    console.error("Yaply: Comment section title contains invalid characters. Allowed: A-Z, a-z, 0-9, - $ ! @ # % ^ & * ( ) [ ] { } and spaces.");
                    return;
                }

                // if it's too short
                if (title.length < 5) {
                    console.error("Yaply: Comment section title must be at least 5 characters.");
                    return;
                }
            }

            this.currentTheme = theme === "dark" ? "dark" : "white";
            this.lastInitOptions = { website_id, url, unique_identicator, theme: this.currentTheme };

            const currentUrl = url || window.location.href;
            const encodedWebsiteId = encodeURIComponent(website_id);
            const encodedUrl = encodeURIComponent(currentUrl);
            const encodedIdentifier = unique_identicator
                ? encodeURIComponent(unique_identicator)
                : "";

            const separator = "$$$<<<>>>...";
            const comment_section_id =
                encodedWebsiteId +
                separator +
                encodedUrl +
                (encodedIdentifier ? separator + encodedIdentifier : "");


            let theme_settings = verifySection(comment_section_id, website_id, currentUrl, title);

            if (theme) theme_settings = theme;

            // Take URL queries
            const urlParams = new URLSearchParams(window.location.search);

            // If there is yaply_highlight in queries, take the ID
            const highlightId = urlParams.get('yaply_highlight');

            // Build the embed URL
            let embedUrl = `https://embed.yaply.chat/embed/comments?comment_section_id=${comment_section_id}&sort=best`;

            // Append highlight if it exists
            if (highlightId && typeof window !== 'undefined' && window.location && window.location.href) {
                embedUrl += `&highlight=${highlightId}`;

                // Remove yaply_highlight
                urlParams.delete('yaply_highlight');

                const currentUrl = new URL(window.location.href);
                // Rebuild URL safely
                const queryString = urlParams.toString();
                const newUrl = currentUrl.origin + currentUrl.pathname + (queryString ? '?' + queryString : '');

                // Update browser URL without reloading
                window.history.replaceState({}, '', newUrl);
            }

            let loaderTextColor = "#333";
            let loaderBgColor = "#e0e0e0";
            let loaderBarGradient = "linear-gradient(90deg, #007bff, #00c6ff)";
            let refreshBtnBg = "#007bff";
            let refreshBtnHover = "#0056b3";
            let refreshBtnActive = "#004999";

            // Check verify_section_response for theme and swap colors accordingly
            if (
                theme_settings
            ) {
                console.log("Site theme:", theme_settings);
                if (theme === "light") {
                    // Use dark colors for text
                    loaderTextColor = "#fff";
                    loaderBgColor = "#222";
                    loaderBarGradient = "linear-gradient(90deg, #ff9800, #ffc107)";
                    refreshBtnBg = "#444";
                    refreshBtnHover = "#222";
                    refreshBtnActive = "#111";
                } else if (theme_settings === "dark") {
                    // Use light colors for text
                    loaderTextColor = "#f5f5f5";
                    loaderBgColor = "#f5f5f5";
                    loaderBarGradient = "linear-gradient(90deg, #007bff, #00c6ff)";
                    refreshBtnBg = "#007bff";
                    refreshBtnHover = "#0056b3";
                    refreshBtnActive = "#004999";
                }
            }

            const loaderHTML = `
                <div id="yaply-loader" style="font-family: 'Segoe UI', sans-serif; color: ${loaderTextColor}; text-align: center; padding: 32px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <svg class="yaply-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: ${refreshBtnBg};">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                        </svg>
                        <span style="font-size: 15px; font-weight: 500;">Yaply is loading</span>
                    </div>
                    <p style="font-size: 13px; color: ${loaderTextColor}; opacity: 0.7; margin: 0;">
                        If this takes longer than a few seconds, try refreshing.
                    </p>
                    <button id="yaply-refresh"
                        style="background: ${refreshBtnBg}; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: background 0.2s; display: flex; align-items: center; gap: 6px;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                            <path d="M3 3v5h5"/>
                            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
                            <path d="M16 21h5v-5"/>
                        </svg>
                        Refresh
                    </button>
                </div>

                <style>
                    @keyframes yaply-spin {
                        from {
                            transform: rotate(0deg);
                        }
                        to {
                            transform: rotate(360deg);
                        }
                    }

                    .yaply-spinner {
                        animation: yaply-spin 1s linear infinite;
                    }

                    #yaply-refresh:hover {
                        background: ${refreshBtnHover};
                    }

                    #yaply-refresh:active {
                        background: ${refreshBtnActive};
                    }
                </style>
            `;
            container.innerHTML = loaderHTML;

            container.style.position = "relative";
            container.style.borderRadius = "16px";
            container.style.overflow = "hidden";

            const iframe = document.createElement("iframe");
            iframe.src = embedUrl;
            iframe.style.width = "100%";
            iframe.style.height = "100%";
            iframe.style.border = "0";
            iframe.style.display = "block";
            iframe.style.borderRadius = "inherit";

            // Add sandbox attributes to allow popups, scripts, and same-origin access
            iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-forms clipboard-write");

            this.iframe = iframe;

            // do test javascript code here that will append to local storage "test" "test"
            localStorage.setItem("test", "test");

            setTimeout(() => {
                container.appendChild(iframe);

                iframe.onload = () => {
                    const loader = document.getElementById("yaply-loader");
                    if (loader) loader.remove();
                    iframe.style.display = "block";

                    this._sendTheme();
                };
            }, 2000);

            setTimeout(() => {
                const refreshButton = document.getElementById("yaply-refresh");
                if (refreshButton) {
                    refreshButton.onclick = () => {
                        this.reload();
                    };
                }
            }, 100);
        }

        setTheme(theme) {
            const validTheme = theme === "dark" ? "dark" : "white";
            this.currentTheme = validTheme;
            this._sendTheme();
        }

        reload(options = {}) {
            const params = {
                ...this.lastInitOptions,
                ...options,
                theme: options.theme || this.currentTheme
            };

            if (!params || !params.website_id) {
                console.error("Yaply: Cannot reload without prior init or website_id.");
                return;
            }

            this.init(params);
        }

        _sendTheme() {
            if (this.iframe && this.iframe.contentWindow) {
                this.iframe.contentWindow.postMessage(
                    {
                        type: "SET_THEME",
                        theme: this.currentTheme,
                    },
                    "*"
                );
            }
        }

        _handleMessage(event) {
            // Ignore messages not from Yaply
            if (!event.data || typeof event.data !== "object") return;
            if (event.data?.source === "react-devtools-content-script") return;

            console.log("Yaply received message:", event.data);

            // For sharing comments
            if (event.data.type === 'COPY_LINK') {
                const currentUrl = new URL(window.location.href);
                currentUrl.searchParams.set('yaply_highlight', event.data.commentId);
                navigator.clipboard.writeText(currentUrl.toString())
            }

            // Handle OPEN_LOGIN — iframe asks us to redirect to login page
            if (event.data.type === "OPEN_LOGIN" && event.data.url) {
                if (this.iframe) this.iframe.src = event.data.url;
                return;
            }

            if (event.data.type === "CANCEL_LOGIN") {
                // Reload this iframe back to comments
                if (this.lastInitOptions) this.reload();

                // Reload other Yaply instances on the page
                for (const instance of yaplyInstances) {
                    if (instance !== this) instance.reload();
                }
                return;
            }

            // Handle LOGIN_SUCCESS — login page completed authentication
            if (event.data.type === "LOGIN_SUCCESS") { // && event.data.tokens
                /*try {
                    const { accessToken, refreshToken } = event.data.tokens;
                    localStorage.setItem("access_token", accessToken);
                    localStorage.setItem("refresh_token", refreshToken);
                    console.log("✅ Yaply tokens saved in localStorage");
                } catch (err) {
                    console.warn("⚠️ Could not store Yaply tokens:", err);
                }*/

                // Reload this iframe back to comments
                if (this.lastInitOptions) this.reload();

                // Reload other Yaply instances on the page
                for (const instance of yaplyInstances) {
                    if (instance !== this) instance.reload();
                }

                return;
            }
        }
    }

    window.Yaply = {
        create: function (containerId) {
            return new Yaply(containerId);
        },
    };
})();
