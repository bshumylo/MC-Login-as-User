define(['handlers/navbar-menu', 'login-as-user:helpers/impersonation'], (Dep, impersonation) => {

    return class extends Dep {

        logout() {
            if (!impersonation.getState(this.view.getHelper())) {
                super.logout();

                return;
            }

            // EspoCRM shows the error if the request fails.
            impersonation.stopAndReload(this.view.getHelper()).catch(() => {});
        }
    };
});
