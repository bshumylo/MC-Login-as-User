/**
 * Client side of "login as user". The state itself lives in a server-signed HttpOnly cookie,
 * the frontend only asks the backend to start or stop it.
 */
define(() => {

    /**
     * The backend requires the header as a CSRF guard. Espo.Ajax (EspoCRM 10) does not add it by itself.
     */
    const options = {
        headers: {'X-Requested-With': 'XMLHttpRequest'},
    };

    return {
        /**
         * @param {module:helper} helper
         * @return {?{actorId: string, actorName: string}}
         */
        getState(helper) {
            return helper.getAppParam('loginAsUser') || null;
        },

        /**
         * @param {string} userId
         * @return {Promise}
         */
        start(userId) {
            return Espo.Ajax.postRequest('LoginAsUser/start', {userId: userId}, options);
        },

        /**
         * @return {Promise}
         */
        stop() {
            return Espo.Ajax.postRequest('LoginAsUser/stop', {}, options);
        },

        reloadToHome() {
            window.location.hash = '';
            window.location.reload();
        },

        /**
         * Ends "login as user" and opens the home page as the administrator.
         *
         * The browser cache (metadata, language, layouts) may hold the data of the user: EspoCRM refetches it
         * when the cache timestamp changes, for example after an upgrade. For a regular user the server cuts
         * this data by ACL. The core clears the cache when another user logs in; this extension changes the user
         * without a login, so it clears the cache itself. The next page load fetches the data as the
         * administrator. The cache is not cleared at start: when the ticket expires, the browser must still
         * hold the data of the administrator.
         *
         * @param {module:view-helper} helper
         * @return {Promise}
         */
        stopAndReload(helper) {
            return this.stop().then(() => {
                if (helper.cache) {
                    helper.cache.clear();
                }

                this.reloadToHome();
            });
        },

        /**
         * Versions before 1.0.0 kept the target user id in a plain cookie. It is not used anymore.
         */
        removeLegacyCookie() {
            document.cookie = 'login-as-user-id=; SameSite=Lax; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/';
        },
    };
});
