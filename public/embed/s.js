(function () {
    class Yaply {
        constructor() {
            this.iframe = null;
            this.currentTheme = "white";
            this.lastInitOptions = null;
        }

        /// IMPORTANT !!!!!!

        // BEFORE EMBEDDING THE URL WE NEED TO CREATE OR FETCH THE COMMENT SECTION VIA THE API ENDPOINT

        init({ website_id, url, unique_identicator, theme = "white", title = null }) {
            if (!website_id) {
                console.error("Yaply: website_id is required.");
                return;
            }

            const container = document.getElementById("yaply");
            if (!container) {
                console.error("Yaply: No element with ID 'yaply' found.");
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


            try {
                fetch("http://localhost:4000/api/comment_section/verify_section", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        comment_section_id: comment_section_id,
                        website_id: website_id,
                        url: currentUrl,
                        title: title
                    })
                }).catch(() => { });
            } catch (e) {
                // ignore errors
            }


            const embedUrl =
                "http://localhost:3000/embed/comments?comment_section_id=" +
                comment_section_id +
                "&sort=best";

            const loaderHTML = `
                <div id="yaply-loader" style="font-family: 'Segoe UI', sans-serif; color: #333; text-align: center; padding: 24px;">
                    <p style="font-size: 16px; margin-bottom: 16px;">
                        <strong>Yaply is loading</strong><br>
                        If this takes longer than a few seconds, try refreshing.
                    </p>

                    <div style="position: relative; margin: 0 auto 20px; width: 80%; height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden;">
                        <div class="yaply-loading-bar" style="position: absolute; top: 0; left: 0; height: 100%; width: 100%; background: linear-gradient(90deg, #007bff, #00c6ff); animation: yaply-bar 1.5s linear infinite;"></div>
                    </div>

                    <button id="yaply-refresh"
                        style="background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; font-size: 14px; cursor: pointer; transition: background 0.3s;">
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
                        background: #0056b3;
                    }

                    #yaply-refresh:active {
                        background: #004999;
                    }
                </style>
            `;
            container.innerHTML = loaderHTML;

            const iframe = document.createElement("iframe");
            iframe.src = embedUrl;
            iframe.width = "100%";
            iframe.height = "500px";
            iframe.style.border = "none";
            iframe.style.display = "none";

            this.iframe = iframe;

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
    }

    window.Yaply = new Yaply();
})();
