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
    class Yaply {
        constructor(containerId) {
            this.iframe = null;
            this.currentTheme = "white";
            this.lastInitOptions = null;
            this.containerId = containerId;
            this._messageListener = this._handleMessage.bind(this);

            // Attach message listener specific to this instance
            window.addEventListener("message", this._messageListener);
        }

        /// IMPORTANT !!!!!!

        // BEFORE EMBEDDING THE URL WE NEED TO CREATE OR FETCH THE COMMENT SECTION VIA THE API ENDPOINT

        init({ website_id, url, unique_identicator, theme = "white", title = null }) {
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
            } else if (title.length < 5 || title.length > 50) {
                console.error("Yaply: Comment section title must be between 5 and 50 characters.");
                return;
            } else if (!/^[A-Za-z0-9\-\$\!\@\#\%\^\&\*\(\)\[\]\{\}\s]+$/.test(title)) {
                console.error("Yaply: Comment section title contains invalid characters. Allowed: A-Z, a-z, 0-9, - $ ! @ # % ^ & * ( ) [ ] { } and spaces.");
                return;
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

            const embedUrl =
                "https://embed.yaply.chat/embed/comments?comment_section_id=" +
                comment_section_id +
                "&sort=best";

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
                <div id="yaply-loader" style="font-family: 'Segoe UI', sans-serif; color: ${loaderTextColor}; text-align: center; padding: 24px;">
                    <p style="font-size: 16px; margin-bottom: 16px;">
                        <strong>Yaply is loading</strong><br>
                        If this takes longer than a few seconds, try refreshing.
                    </p>

                    <div style="position: relative; margin: 0 auto 20px; width: 80%; height: 8px; background: ${loaderBgColor}; border-radius: 4px; overflow: hidden;">
                        <div class="yaply-loading-bar" style="position: absolute; top: 0; left: 0; height: 100%; width: 100%; background: ${loaderBarGradient}; animation: yaply-bar 1.5s linear infinite;"></div>
                    </div>

                    <button id="yaply-refresh"
                        style="background: ${refreshBtnBg}; color: ${loaderTextColor}; border: none; padding: 10px 20px; border-radius: 5px; font-size: 14px; cursor: pointer; transition: background 0.3s;">
                        🔄 Refresh
                    </button>
                </div>

                <style>
                    @keyframes yaply-bar {
                        0% {
                            transform: translateX(-100%);
                        }
                        100% {
                            transform: translateX(100%);
                        }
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
            iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-forms");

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
            if (!this.iframe || !this.iframe.contentWindow) return;

            // Ignore React DevTools or other unexpected sources
            if (event.data?.source === "react-devtools-content-script") return;

            console.log("Yaply instance received message:", event.data);

            // Forward generic messages to the iframe
            this.iframe.contentWindow.postMessage(event.data, "*");

            // Handle special "OPEN_POPUP" event from embed
            if (event.data?.type === "OPEN_POPUP" && event.data?.url) {
                this._openPopup(event.data.url);
            }

            // Optional: save tokens if message contains them
            const { accessToken, refreshToken } = event.data || {};
            if (accessToken && refreshToken) {
                try {
                    localStorage.setItem("access_token", accessToken);
                    localStorage.setItem("refresh_token", refreshToken);
                    console.log("✅ Tokens stored in parent localStorage and forwarded to iframe");
                } catch (e) {
                    console.warn("⚠️ Failed to save tokens in localStorage:", e);
                }
            }
        }

        // Popup helper
        _openPopup(url) {
            const width = 400;
            const height = 500;
            const left = window.screenX + (window.innerWidth - width) / 2;
            const top = window.screenY + (window.innerHeight - height) / 2;

            const popup = window.open(
                url,
                "YaplyLoginPopup",
                `width=${width},height=${height},left=${left},top=${top},noopener=no`
            );

            if (!popup) {
                console.error("❌ Failed to open popup");
                return;
            }

            // Listen for messages from popup
            const handleMessage = (event) => {
                if (event.origin !== new URL(url).origin) return;

                const { accessToken, refreshToken } = event.data || {};
                if (accessToken && refreshToken) {
                    localStorage.setItem("access_token", accessToken);
                    localStorage.setItem("refresh_token", refreshToken);
                    console.log("✅ Tokens received from popup");

                    // Forward tokens to iframe
                    if (this.iframe && this.iframe.contentWindow) {
                        this.iframe.contentWindow.postMessage({ accessToken, refreshToken }, "*");
                    }

                    if (!popup.closed) popup.close();
                    window.removeEventListener("message", handleMessage);
                }
            };

            window.addEventListener("message", handleMessage);
        }
    }

    window.Yaply = {
        create: function (containerId) {
            return new Yaply(containerId);
        },
    };
})();
