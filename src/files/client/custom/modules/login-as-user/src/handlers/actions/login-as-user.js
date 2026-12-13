define(['action-handler', 'login-as-user:helpers/impersonation'], (Dep, impersonation) => {

    return class extends Dep {

        isAvailable() {
            const model = this.view.model;
            const user = this.view.getUser();

            // The core setting that turns off "log in as another user" turns off this action too.
            return user.isAdmin() &&
                !this.view.getConfig().get('authAnotherUserDisabled') &&
                !impersonation.getState(this.view.getHelper()) &&
                model.id !== user.id &&
                model.isRegular();
        }

        loginAsUser() {
            Espo.Ui.notifyWait();

            impersonation.start(this.view.model.id)
                .then(() => impersonation.reloadToHome())
                .catch(() => Espo.Ui.notify(false));
        }
    };
});
