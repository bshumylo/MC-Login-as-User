<?php

declare(strict_types=1);

namespace Espo\Modules\LoginAsUser\Classes\Impersonation;

use Espo\Entities\User;

/**
 * Who an administrator may act as. Checked when the ticket is issued and again on every request,
 * because the users can change while a ticket is valid.
 */
class TargetPolicy
{
    public function isAllowed(User $actor, User $target): bool
    {
        if (!self::isEffectiveAdmin($actor) || !$actor->isActive()) {
            return false;
        }

        if ($actor->getId() === $target->getId()) {
            return false;
        }

        if (!$target->isActive()) {
            return false;
        }

        // The same rule as the EspoCRM core "log in as another user" feature: regular users only.
        // No administrators, super-admins, portal, API or system users.
        return $target->isRegular();
    }

    /**
     * An administrator whose session is not limited by access scopes. EspoCRM 10.1+ can limit the token
     * of an administrator to some scopes; without the admin scope it must not act as an administrator.
     * EspoCRM 10.0 has no scopes, so there it is the plain admin check.
     */
    public static function isEffectiveAdmin(User $user): bool
    {
        // @phpstan-ignore function.alreadyNarrowedType (the method does not exist in EspoCRM 10.0)
        return method_exists($user, 'isEffectiveAdmin') ? $user->isEffectiveAdmin() : $user->isAdmin();
    }
}
