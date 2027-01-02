// GENERADO por `pnpm generate:api-types` desde http://localhost:3100/tekoapp-backend/api/swagger-json — no editar a mano.
export interface paths {
    "/tekoapp-backend/api/healthcheck": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Verifica el estado de salud global de la infraestructura de TekoApp */
        get: operations["HealthController_check"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/healthcheck/details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Detalle del estado por dependencia y versión */
        get: operations["HealthController_details"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/captcha-config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Configuración pública del captcha.
         * @description Modo, sitekey, URL del emisor y acción de cada formulario. Con `mode=off`, `siteKey` e `issuer` son null. Con `enforce`, login, cambio de contraseña expirada, registro y los `send-*` exigen la cabecera `X-Captcha-Token`.
         */
        get: operations["AuthApiController_captchaConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Login del usuario con hash dinámico y nonce.
         * @description Correo inexistente, contraseña incorrecta, cuenta sin contraseña y correo sin verificar responden el mismo 401 (errorCode INVALID_CREDENTIALS). Después de responder, a una cuenta sin contraseña se le envía el link para crearla y, con la contraseña correcta, a una sin verificar se le reenvía la verificación. Los estados de la cuenta solo se informan con la contraseña correcta. El bloqueo temporal (429 ACCOUNT_TEMPORARILY_LOCKED) aplica por correo, exista o no.
         */
        post: operations["AuthApiController_login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/login/mfa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Segundo paso del login con MFA.
         * @description Completa el login con el `mfaToken` y un código TOTP o de recuperación. Responde como el login (cookies y accessToken). Cada desafío admite 5 intentos y vence a los 5 minutos; solo vale el último emitido por usuario. Cada código incorrecto suma al bloqueo temporal del login.
         */
        post: operations["AuthApiController_loginMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/create-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Creación de credenciales y password del usuario.
         * @description Creación de credenciales y password del usuario.
         */
        post: operations["AuthApiController_createPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Cambio de credenciales y password del usuario.
         * @description Cambio de credenciales y password del usuario.
         */
        put: operations["AuthApiController_changePassword"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/change-expired-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Cambio de contraseña expirada (pre-login).
         * @description Permite cambiar la contraseña cuando ya expiró y el usuario no puede loguearse. Valida la contraseña vieja contra la credencial activa más reciente, aplica complejidad a la nueva y rota manteniendo el histórico.
         */
        put: operations["AuthApiController_changeExpiredPassword"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Olvidé mi contraseña. Cambio de credenciales y password del usuario.
         * @description Olvidé mi contraseña. Cambio de credenciales y password del usuario.
         */
        put: operations["AuthApiController_forgotPassword"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/nonce": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Genera un nonce anti-replay para el login.
         * @description Devuelve un nonce de uso único con TTL corto que el frontend debe incluir dentro del payload cifrado del login ({ password, nonce }).
         */
        post: operations["AuthApiController_nonce"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/public-key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Clave pública RSA para cifrar el login (pre-login).
         * @description Devuelve la clave pública (PEM) usada para cifrar {password, nonce} con OAEP-SHA256 antes de POST /auth/login. Pensado para clientes sin servidor propio (ej. mobile) que no pueden llevar la clave hardcodeada.
         */
        get: operations["AuthApiController_publicKey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Perfil del usuario autenticado.
         * @description Devuelve el perfil del usuario logueado (identificador público referenceId, nunca el id interno), roles y permisos.
         */
        get: operations["AuthApiController_me"];
        /**
         * Autoedición de perfil del usuario autenticado.
         * @description El propio usuario actualiza sus datos básicos (nombre, teléfono, avatar) — nunca email, status ni campos administrativos, eso sigue en PUT /users/:id (requiere permiso de admin).
         */
        put: operations["AuthApiController_updateMe"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/refresh-token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresca el token de acceso usando el token de refresco.
         * @description Requiere identificar la aplicación cliente y la cookie refreshToken. Devuelve un access token nuevo y rota el refresh token (cookie refreshToken nueva, que el cliente debe conservar). Exige el correo verificado. Reusar un refresh ya rotado fuera de la ventana de gracia (REFRESH_REUSE_GRACE_SECONDS) revoca la sesión.
         */
        post: operations["AuthApiController_refreshToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AuthApiController_logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/scope": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtiene el scope del usuario.
         * @description Obtiene el scope del usuario, sus roles y permisos asignados.
         */
        get: operations["AuthApiController_scope"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/email/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verifica el email con el token del link enviado por correo.
         * @description Consume el link (un solo uso) y activa al usuario pendiente. No requiere sesión.
         */
        post: operations["AuthApiController_verifyEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/email/send-verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enviar email de verificación
         * @description Responde siempre lo mismo, exista o no la cuenta. La búsqueda y el envío ocurren después de responder; al superar el cupo por dirección el correo se descarta en silencio. El 429 solo aplica por IP.
         */
        post: operations["AuthApiController_sendVerificationEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/email/send-create-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enviar email para crear la contraseña
         * @description Responde siempre lo mismo, exista o no la cuenta. La búsqueda y el envío ocurren después de responder; al superar el cupo por dirección el correo se descarta en silencio. El 429 solo aplica por IP.
         */
        post: operations["sendCreatePasswordEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/email/send-password-reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enviar email para recuperación de contraseña
         * @description Responde siempre lo mismo, exista o no la cuenta. La búsqueda y el envío ocurren después de responder; al superar el cupo por dirección el correo se descarta en silencio. El 429 solo aplica por IP.
         */
        post: operations["AuthApiController_sendPasswordResetEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Sesiones (dispositivos) abiertas del usuario autenticado.
         * @description Solo las vigentes, ordenadas por último uso. `current` marca la sesión del access token usado; es false en todas si el token no tiene `sid`.
         */
        get: operations["AuthSessionsApiController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Cierra una sesión propia.
         * @description Impide renovar esa sesión (puede ser la actual). Sus access token ya emitidos siguen valiendo hasta vencer, salvo en /auth/sessions.
         */
        delete: operations["AuthSessionsApiController_revoke"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/sessions/revoke-others": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cierra todas las demás sesiones del usuario.
         * @description Impide renovar las otras sesiones. Sus access token ya emitidos siguen valiendo hasta vencer, salvo en /auth/sessions.
         */
        post: operations["AuthSessionsApiController_revokeOthers"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/mfa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Estado del MFA del usuario autenticado. */
        get: operations["AuthMfaApiController_status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/mfa/enroll": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Inicia el alta del MFA (TOTP).
         * @description Exige la contraseña (cifrada como en el login, con un nonce nuevo). Crea o reemplaza un secreto pendiente; no queda activo hasta confirmarlo.
         */
        post: operations["AuthMfaApiController_enroll"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/mfa/enroll/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirma el alta del MFA y entrega los códigos de recuperación.
         * @description Cierra las demás sesiones del usuario (no se pueden renovar) y conserva la actual.
         */
        post: operations["AuthMfaApiController_confirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/mfa/disable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Desactiva el MFA.
         * @description Exige la contraseña (cifrada como en el login, con un nonce nuevo) y un código TOTP o de recuperación.
         */
        post: operations["AuthMfaApiController_disable"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/mfa/recovery-codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Regenera los códigos de recuperación.
         * @description Invalida los anteriores. Solo con un código TOTP.
         */
        post: operations["AuthMfaApiController_regenerateRecoveryCodes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/image": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sube una imagen y la almacena en S3. Optimiza con Sharp si está disponible. */
        post: operations["UploadsController_uploadImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/document": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sube un documento (PDF, Word) y lo almacena en S3. */
        post: operations["UploadsController_uploadDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sube un avatar (solo imágenes). Crea thumbnail 150x150 automáticamente. */
        post: operations["UploadsController_uploadAvatar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/merchant-docs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sube documentos de onboarding de merchant a S3 y actualiza los datos de documento del usuario. */
        post: operations["UploadsController_uploadMerchantDocs"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/presigned-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Genera una URL presignada de acceso temporal para un archivo en S3. */
        get: operations["UploadsController_getPresignedUrl"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/info/{filename}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["UploadsController_getFileInfo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/uploads/{filename}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Elimina un archivo de S3 por su clave. */
        delete: operations["UploadsController_deleteFile"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar todos los roles
         * @description Obtiene una lista de todos los roles con filtros opcionales por estado y búsqueda.
         */
        get: operations["AdminRolesApiController_getAllRoles"];
        put?: never;
        /**
         * Crear un nuevo rol
         * @description Crea un nuevo rol en el sistema con nombre y descripción.
         */
        post: operations["AdminRolesApiController_createRole"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/roles/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener un rol por ID
         * @description Obtiene los detalles de un rol específico por su ID, incluyendo los permisos asignados.
         */
        get: operations["AdminRolesApiController_getRoleById"];
        /**
         * Actualizar un rol
         * @description Actualiza los datos de un rol existente (nombre, descripción, estado).
         */
        put: operations["AdminRolesApiController_updateRole"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/{userId}/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener usuario con roles y permisos
         * @description Obtiene un usuario con todos sus roles y permisos (heredados y directos).
         */
        get: operations["AdminUsersRolesApiController_getUserWithRoles"];
        put?: never;
        /**
         * Asignar roles a un usuario
         * @description Asigna una lista de roles a un usuario. Reemplaza los roles existentes.
         */
        post: operations["AdminUsersRolesApiController_assignRolesToUser"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/{userId}/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Asignar permisos directos a un usuario
         * @description Asigna permisos directos a un usuario (adicionales a los heredados por roles).
         */
        post: operations["AdminUsersRolesApiController_assignPermissionsToUser"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/onboarding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Onboarding de un nuevo usuario
         * @description Responde lo mismo si el correo es nuevo o ya estaba registrado. En el segundo caso la cuenta no se modifica y se avisa a su dueño por correo.
         */
        post: operations["OnboardingController_onboarding"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar todos los usuarios
         * @description Retorna la lista de usuarios en todos los estados
         */
        get: operations["AdminUsersController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/reference/{referenceId}/edit-context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtiene usuario con su contexto por referenceId
         * @description Obtiene el usuario por su UUID público con su contexto (acceso, asignaciones, permisos).
         */
        get: operations["getEditContext"];
        /**
         * Actualizar usuario y su contexto por referenceId
         * @description Actualiza el usuario por su UUID público con su contexto (acceso, asignaciones, permisos).
         */
        put: operations["updateEditContext"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/reference/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener usuario por referenceId
         * @description Retorna un usuario específico por su UUID público. Uso frontend.
         */
        get: operations["AdminUsersController_findOneByReference"];
        /**
         * Actualizar un usuario por referenceId
         * @description Actualiza los datos del usuario por su UUID público. Uso frontend.
         */
        put: operations["AdminUsersController_updateByReference"];
        post?: never;
        /**
         * Eliminar un usuario por referenceId
         * @description Inactiva el usuario por su UUID público (soft delete). Uso frontend.
         */
        delete: operations["AdminUsersController_deleteByReference"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/reference/{referenceId}/mfa/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restablecer la verificación en dos pasos de un usuario
         * @description Soporte: da de baja el MFA, cierra las sesiones del usuario y le avisa por correo. Queda auditado con el motivo.
         */
        post: operations["AdminUsersController_resetMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener usuario por ID interno
         * @description Retorna un usuario específico por su ID numérico. Uso interno/backend.
         */
        get: operations["AdminUsersController_findOne"];
        /**
         * Actualizar un usuario por ID interno
         * @description Actualiza los datos del usuario por su ID numérico. Uso interno/backend.
         */
        put: operations["AdminUsersController_update"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/{id}/block": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Bloquear un usuario por ID interno
         * @description Bloquea un usuario por su ID numérico y registra el motivo. Uso interno/backend.
         */
        patch: operations["AdminUsersController_block"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/users/{id}/unblock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Desbloquear un usuario por ID interno
         * @description Desbloquea un usuario por su ID numérico y registra el motivo. Uso interno/backend.
         */
        patch: operations["AdminUsersController_unblock"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/mfa/reencrypt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Recifrar los secretos MFA con la clave vigente (rotación) */
        post: operations["AdminMfaController_reencrypt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener lista de profesionales con filtros */
        get: operations["ProfessionalsController_getProfessionals"];
        put?: never;
        /** Registrar un nuevo profesional */
        post: operations["ProfessionalsController_registerProfessional"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/nearby": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener profesionales cercanos por ubicación */
        get: operations["ProfessionalsController_getNearbyProfessionals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/search/skills": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Buscar profesionales por habilidades */
        get: operations["ProfessionalsController_searchBySkills"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/top-rated": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener profesionales mejor calificados */
        get: operations["ProfessionalsController_getTopRatedProfessionals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener el perfil profesional propio del usuario autenticado */
        get: operations["ProfessionalsController_getMyProfessionalProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/reference/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener un profesional por su referenceId */
        get: operations["ProfessionalsController_getProfessionalByReference"];
        /** Actualizar perfil de profesional por referenceId */
        put: operations["ProfessionalsController_updateProfessionalByReference"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener un profesional por ID */
        get: operations["ProfessionalsController_getProfessionalById"];
        /** Actualizar perfil de profesional */
        put: operations["ProfessionalsController_updateProfessional"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Actualizar disponibilidad del profesional */
        post: operations["ProfessionalsController_updateAvailability"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}/location": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Actualizar ubicación del profesional */
        post: operations["ProfessionalsController_updateLocation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener servicios del profesional */
        get: operations["ProfessionalsController_getProfessionalServices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener reseñas del profesional */
        get: operations["ProfessionalsController_getProfessionalReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{id}/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener estadísticas del profesional */
        get: operations["ProfessionalsController_getProfessionalStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Buscar y listar profesionales (staff, solo lectura)
         * @description Incluye todos los estados e inactivos, más recientes primero. page/pageSize (máx. 100).
         */
        get: operations["AdminProfessionalsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/{id}/status-history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Historial de cambios de estado del profesional (solo admin)
         * @description Transiciones verify/reject/suspend/reactivate tomadas del audit-log, más recientes primero. page/pageSize (máx. 100).
         */
        get: operations["AdminProfessionalsController_getStatusHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/{id}/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verificar o rechazar al profesional (solo admin)
         * @description PENDING/REJECTED -> APPROVED (isVerified=true, nota opcional) o REJECTED (isVerified=false, nota obligatoria).
         */
        post: operations["AdminProfessionalsController_verifyProfessional"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/{id}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Suspender profesional (solo admin) */
        post: operations["AdminProfessionalsController_suspendProfessional"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/{id}/reactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reactivar un profesional suspendido (solo admin)
         * @description SUSPENDED -> APPROVED; cualquier otro estado responde 409. El motivo es obligatorio.
         */
        post: operations["AdminProfessionalsController_reactivateProfessional"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Exportar profesionales a CSV (staff)
         * @description Mismos filtros que el listado público, sin paginar.
         */
        get: operations["AdminProfessionalsExportController_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener historial de notificaciones paginado del usuario */
        get: operations["NotificationsController_findAll"];
        put?: never;
        /** Emitir y encolar una nueva notificación */
        post: operations["NotificationsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/unread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar las notificaciones no leídas */
        get: operations["NotificationsController_findUnread"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/unread/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener contador de elementos no leídos */
        get: operations["NotificationsController_getUnreadCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Marcar una notificación específica como leída */
        put: operations["NotificationsController_markAsRead"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Marcar todas las notificaciones del usuario como leídas */
        put: operations["NotificationsController_markAllAsRead"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remover una notificación del historial */
        delete: operations["NotificationsController_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Stream en tiempo real de notificaciones (SSE) para el usuario autenticado — solo cubre "app abierta ahora mismo", complementario a Web Push/FCM */
        get: operations["NotificationsController_stream"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/push/vapid-public-key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener la clave pública VAPID para pushManager.subscribe() */
        get: operations["NotificationsController_getVapidPublicKey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/push-subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Registrar (o actualizar) la suscripción Web Push del navegador actual */
        post: operations["NotificationsController_registerPushSubscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/push-subscriptions/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Dar de baja una suscripción Web Push */
        delete: operations["NotificationsController_removePushSubscription"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/fcm-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Registrar (o actualizar) el token FCM del dispositivo actual */
        post: operations["NotificationsController_registerFcmToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notifications/fcm-tokens/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Dar de baja un token FCM */
        delete: operations["NotificationsController_removeFcmToken"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/notification-preferences/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener las preferencias de notificación del usuario autenticado (un ítem por tipo) */
        get: operations["NotificationPreferencesController_getMyPreferences"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Activar/desactivar un tipo de notificación puntual (auto-save por switch) */
        patch: operations["NotificationPreferencesController_updateMyPreference"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener lista de servicios con filtros */
        get: operations["ServicesController_getServices"];
        put?: never;
        /** Crear un nuevo servicio */
        post: operations["ServicesController_createService"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/nearby": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener servicios cercanos por ubicación */
        get: operations["ServicesController_getNearbyServices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/my-services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener servicios del usuario autenticado */
        get: operations["ServicesController_getMyServices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/dashboard/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener estadísticas del dashboard */
        get: operations["ServicesController_getDashboardStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener un servicio por ID */
        get: operations["ServicesController_getServiceById"];
        /** Actualizar un servicio */
        put: operations["ServicesController_updateService"];
        post?: never;
        /** Cancelar un servicio */
        delete: operations["ServicesController_cancelService"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Aceptar un servicio (solo profesionales) */
        post: operations["ServicesController_acceptService"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Iniciar un servicio (solo profesionales) */
        post: operations["ServicesController_startService"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Completar un servicio (solo profesionales) */
        post: operations["ServicesController_completeService"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener solicitudes de un servicio
         * @description El cliente dueño (y admin) ve todas las ofertas, cada una con `professional.user` (nombre y apellido). Un profesional ve únicamente sus propias ofertas sobre el servicio (DEF-BE-053). Cualquier otro usuario recibe 403.
         */
        get: operations["ServicesController_getServiceRequests"];
        put?: never;
        /** Crear una solicitud para un servicio (solo profesionales) */
        post: operations["ServicesController_createServiceRequest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/requests/{requestId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Responder a una solicitud de servicio */
        put: operations["ServicesController_respondToServiceRequest"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/service-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar tipos de servicio activos */
        get: operations["ServiceTypesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/update": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Actualizar ubicación del profesional
         * @description Permite a un proveedor autenticado renovar su posición geográfica.
         */
        post: operations["LocationsController_updateLocation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/online": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Cambiar el estado online del profesional autenticado
         * @description true = empieza a poder emitir ubicación en vivo; false = deja de estar disponible para el mapa de cercanos.
         */
        patch: operations["LocationsController_setOnlineStatus"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/nearby": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Buscar profesionales cercanos via Haversine
         * @description Solo profesionales en línea, con posición APROXIMADA (ofuscada ~200-300 m).
         */
        get: operations["LocationsController_findNearbyProfessionals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/professional/{professionalReferenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener coordenadas activas de un profesional */
        get: operations["LocationsController_getProfessionalLocation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/online-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Totalizar profesionales en línea concurrentes */
        get: operations["LocationsController_getOnlineProfessionalsCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/area": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Profesionales en línea dentro de un bounding-box, con posición APROXIMADA */
        get: operations["LocationsController_getProfessionalsByArea"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/locations/distance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Calcular distancia geodésica escalar entre dos puntos coordenados autónomos */
        get: operations["LocationsController_calculateDistance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/realtime/ticket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Emitir un ticket de un solo uso para el WebSocket /locations
         * @description La sesión del socket abierto con el ticket termina cuando vence el access token usado para pedirlo.
         */
        post: operations["RealtimeController_createTicket"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Crear un nuevo pago
         * @description El MONTO lo calcula el servidor (DEF-BE-058): precio acordado del servicio (finalAmount, oferta aceptada o precio fijo) menos el descuento de la promoción indicada en `promotionCode` (aplicada antes con POST /promotions/apply). `amount` es opcional/deprecado: si se envía y no coincide -> 409 PAYMENT_AMOUNT_MISMATCH (details.expectedAmount). La comisión y los impuestos se calculan sobre ese monto. Un pago FAILED o CANCELLED no bloquea crear uno nuevo para el mismo servicio (DEF-BE-055); PENDING/PROCESSING/COMPLETED/PAID/REFUNDED sí (400).
         */
        post: operations["PaymentController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener los métodos de pago propios */
        get: operations["PaymentController_findMethods"];
        put?: never;
        /** Crear un método de pago */
        post: operations["PaymentController_createMethod"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener los pagos propios del usuario autenticado */
        get: operations["PaymentController_findMine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/received": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Cobros recibidos por el profesional autenticado
         * @description Paginado. No incluye datos del pagador.
         */
        get: operations["PaymentController_findReceived"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/received/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Detalle de un cobro propio del profesional */
        get: operations["PaymentController_findReceivedOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener un pago por ID */
        get: operations["PaymentController_findOne"];
        /** Actualizar un pago */
        put: operations["PaymentController_update"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancelar un pago */
        post: operations["PaymentController_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/checkout-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Crear la sesión de checkout embebido de un pago PENDING
         * @description Solo el dueño del pago. Devuelve integrityToken (un solo uso), sessionId, expirationDate, checkoutFormAction (action del form POST con campo JWT hacia el iframe) y checkoutOrigin (validar event.origin del postMessage). Cada llamada crea una sesión nueva. La confirmación real llega por callback y se consulta con GET /payments/:id/status.
         */
        post: operations["PaymentController_createCheckoutSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Estado liviano de un pago (polling del frontend)
         * @description Dueño o staff. PENDING hasta que la pasarela confirme; COMPLETED o FAILED son terminales. Si el pago sigue PENDING con sesión, verifica contra la pasarela (con throttle de 3 s).
         */
        get: operations["PaymentController_getStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/methods/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Actualizar un método de pago */
        put: operations["PaymentController_updateMethod"];
        post?: never;
        /** Eliminar un método de pago */
        delete: operations["PaymentController_deleteMethod"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Conciliar pagos PENDING con sesión de pasarela
         * @description Consulta a la pasarela los pagos PENDING con sesión de más de olderThanMinutes (default 15) y aplica el resultado. Idempotente. También corre como job cada 10 minutos.
         */
        post: operations["AdminPaymentsController_reconcile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/refunds/pending-manual": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Reembolsos manuales pendientes de confirmación
         * @description Cola de reembolsos MANUAL (transacción REFUND en PENDING), del más antiguo al más nuevo.
         */
        get: operations["AdminPaymentsController_pendingManualRefunds"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/{id}/refunds/{refundId}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirmar un reembolso MANUAL (PENDING_MANUAL -> COMPLETED)
         * @description Staff confirma que la transferencia se hizo. Exige una nota; queda el autor y la fecha en la transacción y en el log de auditoría. Confirmar dos veces -> 409 REFUND_ALREADY_CONFIRMED.
         */
        post: operations["AdminPaymentsController_confirmManualRefund"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Exportar pagos a CSV (staff)
         * @description Mismos filtros que el listado admin, sin paginar.
         */
        get: operations["AdminPaymentsController_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener lista de pagos con filtros */
        get: operations["AdminPaymentsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener resumen de métricas de pagos */
        get: operations["AdminPaymentsController_getSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/trends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener tendencias de pagos */
        get: operations["AdminPaymentsController_getTrends"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/{id}/refund": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reembolsar un pago
         * @description Reembolso agnóstico a la pasarela: si el provider puede (tipo, ventana y primer reembolso) lo ejecuta (refund.method=GATEWAY, COMPLETED). Si no, se registra un reembolso MANUAL (refund.method=MANUAL, status PENDING_MANUAL) con refund.reason = PROVIDER_NO_PARTIAL | PROVIDER_NO_MULTIPLE | OUTSIDE_REFUND_WINDOW | ... hasta que staff lo confirme en POST /admin/payments/:id/refunds/:refundId/confirm. Reglas: parciales consecutivos, nunca por encima del total.
         */
        post: operations["AdminPaymentsController_refund"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/payments/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Detalle de un pago con su saldo reembolsable y sus reembolsos */
        get: operations["AdminPaymentsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/tax/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener la configuración activa de impuestos (IVA) por país
         * @description Paraguay-only por ahora — siempre resuelve el default global (sin país por Service/User todavía). Nunca falla: si no hay ninguna config cargada, devuelve un default seguro y deshabilitado (`isEnabled: false`, `rate: 0`) hasta contar con asesoría fiscal real.
         */
        get: operations["TaxConfigController_getConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/promotions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener todas las promociones */
        get: operations["PromotionsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/promotions/active": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener promociones activas y vigentes */
        get: operations["PromotionsController_findActive"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/promotions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener una promoción por ID */
        get: operations["PromotionsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/promotions/validate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Validar un código de promoción sin aplicarlo */
        post: operations["PromotionsController_validatePromotion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/promotions/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Aplicar una promoción y registrar su uso */
        post: operations["PromotionsController_applyPromotion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/promotions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Crear una nueva promoción */
        post: operations["AdminPromotionsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/promotions/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener estadísticas de uso de promociones */
        get: operations["AdminPromotionsController_getStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/promotions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Actualizar una promoción existente */
        put: operations["AdminPromotionsController_update"];
        post?: never;
        /** Desactivar una promoción (soft delete) */
        delete: operations["AdminPromotionsController_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Crear una nueva calificación */
        post: operations["RatingsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/professional-to-client": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Calificar a un cliente (profesional autenticado) */
        post: operations["RatingsController_createProfessionalToClientRating"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/recent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificaciones recientes */
        get: operations["RatingsController_getRecentRatings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/top-professionals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener profesionales mejor calificados */
        get: operations["RatingsController_getTopRatedProfessionals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/user/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificaciones de un usuario */
        get: operations["RatingsController_findByUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/user/{userId}/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener estadísticas de calificaciones de un usuario */
        get: operations["RatingsController_getUserRatingStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/me/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener mis propias estadísticas de calificaciones (como cliente)
         * @description Resuelve el userId desde el token — evita que el cliente necesite conocer su propio id interno, que `GET /auth/scope` nunca expone.
         */
        get: operations["RatingsController_getMyRatingStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/professional/{professionalId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificaciones de un profesional */
        get: operations["RatingsController_findByProfessional"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/professional/{professionalId}/client-ratings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificaciones de clientes a un profesional */
        get: operations["RatingsController_getClientRatings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/professional/{professionalId}/average": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificación promedio de un profesional */
        get: operations["RatingsController_getAverageRating"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/service/{serviceRequestId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener calificaciones de una solicitud de servicio */
        get: operations["RatingsController_findByServiceRequest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener una calificación específica */
        get: operations["RatingsController_findOne"];
        put?: never;
        post?: never;
        /** Eliminar una calificación */
        delete: operations["RatingsController_remove"];
        options?: never;
        head?: never;
        /** Actualizar una calificación */
        patch: operations["RatingsController_update"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ratings/{id}/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reportar una calificación */
        post: operations["RatingsController_reportRating"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/ratings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener todas las calificaciones */
        get: operations["AdminRatingsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener todas las categorías
         * @description Retorna todas las categorías activas y visibles.
         */
        get: operations["CategoriesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/main": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener categorías principales
         * @description Retorna raíz de categorías (Filtra las subcategorías).
         */
        get: operations["CategoriesController_findMainCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/subcategories/{parentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener subcategorías
         * @description Retorna las subcategorías hijas de una categoría raíz.
         */
        get: operations["CategoriesController_findSubcategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Buscar categorías
         * @description Busca coincidencias por nombre o descripciones indexadas.
         */
        get: operations["CategoriesController_searchCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener categoría por ID
         * @description Busca de forma exacta un registro por ID.
         */
        get: operations["CategoriesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/slug/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener categoría por slug */
        get: operations["CategoriesController_findBySlug"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/categories/{id}/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener métricas y contadores de la categoría */
        get: operations["CategoriesController_getCategoryStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Crear nueva categoría
         * @description Crea una nueva categoría de servicios profesionales.
         */
        post: operations["AdminCategoriesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/categories/all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener todas las categorías (incluyendo inactivas)
         * @description Listado paginado para panel de administración. Query: page (>=1, default 1), pageSize (1..100, default 10). Respuesta: { data, pagination: { total, page, pageSize, totalPages } }.
         */
        get: operations["AdminCategoriesController_findAllWithRelations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Detalle de una categoría, incluidas las ocultas o inactivas */
        get: operations["AdminCategoriesController_findOne"];
        put?: never;
        post?: never;
        /** Eliminar físicamente una categoría */
        delete: operations["AdminCategoriesController_remove"];
        options?: never;
        head?: never;
        /** Actualizar categoría de forma parcial */
        patch: operations["AdminCategoriesController_update"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/categories/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Mutar estado transaccional de una categoría */
        patch: operations["AdminCategoriesController_changeStatus"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/categories/{id}/toggle-visibility": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Invertir bandera de visibilidad pública */
        patch: operations["AdminCategoriesController_toggleVisibility"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/analytics/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener métricas globales consolidadas del panel de control (Dashboard) */
        get: operations["AdminAnalyticsController_getDashboardStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/analytics/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar rendimiento financiero y operativo ordenado por categorías */
        get: operations["AdminAnalyticsController_getCategoryPerformance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/countries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar países
         * @description Retorna el catálogo paginado de países activos. Admite búsqueda por nombre o código ISO.
         */
        get: operations["CountriesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/countries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener país por ID
         * @description Retorna el detalle de un país por su identificador.
         */
        get: operations["CountriesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/currencies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar monedas
         * @description Retorna el catálogo completo de monedas activas (ISO 4217).
         */
        get: operations["CurrenciesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/currencies/{alphaCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener moneda por código
         * @description Retorna el detalle de una moneda por su código alfabético.
         */
        get: operations["CurrenciesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/languages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar idiomas
         * @description Retorna el catálogo completo de idiomas activos.
         */
        get: operations["LanguagesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/languages/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener idioma por ID
         * @description Retorna el detalle de un idioma por su identificador.
         */
        get: operations["LanguagesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/legal/consents/pending": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Documentos legales pendientes de aceptar
         * @description Versiones activas que el usuario autenticado todavía no aceptó.
         */
        get: operations["LegalConsentsController_getPending"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/legal/consents/{versionReferenceId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Aceptar una versión de documento legal
         * @description Crea el registro de aceptación con IP/user-agent capturados server-side.
         */
        post: operations["LegalConsentsController_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/users/me/data-consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Historial propio de consentimientos
         * @description Aceptaciones de documentos legales + consentimientos de uso de contenido propio.
         */
        get: operations["LegalConsentsController_getMyDataConsents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/users/me/content/{contentReferenceId}/consent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revocar el consentimiento de uso de un contenido propio
         * @description Oculta el contenido a nivel de aplicación, salvo retención legal obligatoria.
         */
        delete: operations["LegalConsentsController_revokeContentConsent"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/legal/document-versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** [Staff] Listar versiones de documentos legales */
        get: operations["AdminLegalConsentsController_getDocumentVersions"];
        put?: never;
        /** [Staff] Crear versión de documento legal */
        post: operations["AdminLegalConsentsController_createDocumentVersion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/legal/document-versions/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** [Staff] Actualizar versión de documento legal */
        patch: operations["AdminLegalConsentsController_updateDocumentVersion"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/legal/retention-policies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** [Staff] Listar políticas de retención */
        get: operations["AdminLegalConsentsController_getRetentionPolicies"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * [Staff] Crear/actualizar política de retención
         * @description Upsert por (país, tipo de contenido).
         */
        patch: operations["AdminLegalConsentsController_upsertRetentionPolicy"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/legal/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * [Staff] Auditoría de consentimientos
         * @description Quién aceptó qué, cuándo, con qué IP — paginado.
         */
        get: operations["AdminLegalConsentsController_getConsentsAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/legal/content-consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * [Staff] Auditoría de consentimiento de uso de contenido
         * @description Quién subió qué contenido, con qué alcance de uso, vigente o revocado — paginado.
         */
        get: operations["AdminLegalConsentsController_getContentConsentGrantsAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/legal/documents/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Versión vigente de un documento legal (sin sesión)
         * @description Versión activa ya publicada más reciente. Con `country` se prefiere la del país; si no hay, la internacional (sin país).
         */
        get: operations["PublicLegalDocumentsController_getCurrent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ai-disclosures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Declarar contenido propio como asistido por IA
         * @description Upsert por (entityType, entityReferenceId) — idempotente.
         */
        put: operations["AiDisclosuresController_declare"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/ai-disclosures/{entityType}/{entityReferenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Consultar el disclosure de IA de un contenido puntual
         * @description Devuelve null si el contenido no tiene disclosure.
         */
        get: operations["AiDisclosuresController_getByEntity"];
        put?: never;
        post?: never;
        /** Retirar la propia autodeclaración de IA */
        delete: operations["AiDisclosuresController_retract"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/ai-disclosures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * [Staff] Listado agregado de disclosures de IA
         * @description Paginado, filtrable por entityType/source.
         */
        get: operations["AdminAiDisclosuresController_getAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar la bitácora de un servicio
         * @description Cliente dueño, profesional asignado, o staff con permiso de auditoría.
         */
        get: operations["ServiceProgressController_list"];
        put?: never;
        /**
         * Agregar una entrada de bitácora de avance
         * @description Solo el profesional asignado, y solo mientras el servicio está ACCEPTED/IN_PROGRESS.
         */
        post: operations["ServiceProgressController_createEntry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/progress/{entryId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Eliminar (soft-delete) una entrada propia dentro de la ventana de corrección */
        delete: operations["ServiceProgressController_deleteEntry"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professional-document-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Catálogo de tipos de documento profesional
         * @description Antecedentes, certificados, portafolio — filtrable por país/categoría de servicio.
         */
        get: operations["ProfessionalDocumentTypesController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-document-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Crear un tipo de documento profesional (staff) */
        post: operations["AdminProfessionalDocumentTypesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-document-types/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Editar un tipo de documento profesional (staff) */
        patch: operations["AdminProfessionalDocumentTypesController_update"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/me/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Estado de mis documentos
         * @description Cada tipo aplicable a mi categoría, con mi documento más reciente si existe.
         */
        get: operations["ProfessionalDocumentsController_myDocuments"];
        put?: never;
        /** Cargar un documento de habilitación/antecedente */
        post: operations["ProfessionalDocumentsController_upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{referenceId}/documents/public": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Documentos aprobados y visibles de un profesional (perfil público) */
        get: operations["ProfessionalDocumentsController_publicDocuments"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Cola de revisión — todos los profesionales, paginada
         * @description Filtrable por status/category. Ver openspec/decisions.md.
         */
        get: operations["AdminProfessionalDocumentsController_queue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professionals/{referenceId}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Todos los documentos de un profesional (staff) */
        get: operations["AdminProfessionalDocumentsController_byProfessional"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-documents/{referenceId}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Aprobar o rechazar un documento (staff) */
        patch: operations["AdminProfessionalDocumentsController_review"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/me/portfolio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener mi portafolio (todos los estados y visibilidad) */
        get: operations["ProfessionalPortfolioController_myPortfolio"];
        put?: never;
        /** Subir una foto al portafolio de trabajos propio */
        post: operations["ProfessionalPortfolioController_upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/me/portfolio/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Borrar una foto propia del portafolio */
        delete: operations["ProfessionalPortfolioController_remove"];
        options?: never;
        head?: never;
        /** Editar caption/orden/visibilidad de una foto propia */
        patch: operations["ProfessionalPortfolioController_update"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/professionals/{referenceId}/portfolio/public": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Portafolio visible de un profesional (aprobado + visible) */
        get: operations["ProfessionalPortfolioController_publicPortfolio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-portfolio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Cola de revisión de fotos de portafolio (staff) */
        get: operations["AdminProfessionalPortfolioController_queue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/professional-portfolio/{referenceId}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Aprobar o rechazar una foto de portafolio (staff) */
        patch: operations["AdminProfessionalPortfolioController_review"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/material-catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Catálogo de materiales/calidades para presupuestos
         * @description Filtrable por categoría/país/calidad — paginado. Precios sugeridos, no regulados.
         */
        get: operations["MaterialCatalogController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/material-catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** [Staff] Crear un ítem de catálogo */
        post: operations["AdminMaterialCatalogController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/material-catalog/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** [Staff] Editar un ítem de catálogo */
        patch: operations["AdminMaterialCatalogController_update"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/requests/{requestId}/budget-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar las opciones de presupuesto de una propuesta
         * @description Cliente dueño del servicio o profesional autor de la propuesta.
         */
        get: operations["BudgetsController_list"];
        /**
         * Reemplazar el set de opciones de presupuesto de una propuesta
         * @description Solo el profesional autor, mientras la solicitud sigue pendiente. totalPrice/subtotal se recalculan server-side.
         */
        put: operations["BudgetsController_replace"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/requests/{requestId}/budget-options/{optionReferenceId}/select": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Elegir una opción de presupuesto
         * @description Acepta la propuesta con esa opción — mismo efecto que aceptar una ServiceRequests (competidoras auto-rechazadas). El cliente indica los opcionales y la alternativa de cada grupo; el total lo calcula el servidor.
         */
        patch: operations["BudgetsController_select"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/additional-budgets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar los presupuestos adicionales de un servicio
         * @description Cliente dueño o profesional asignado.
         */
        get: operations["AdditionalBudgetsController_list"];
        put?: never;
        /**
         * Enviar un presupuesto adicional
         * @description Solo el profesional asignado, con el servicio ACCEPTED o IN_PROGRESS (trabajo real encontrado al llegar). Mismo esquema de ítems que las opciones; subtotales y total calculados por el servidor.
         */
        post: operations["AdditionalBudgetsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/additional-budgets/{budgetReferenceId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Aceptar (total o parcialmente) un presupuesto adicional
         * @description Solo el cliente dueño. Elige opcionales y una alternativa por grupo; el total lo calcula el servidor y se suma al monto final del servicio.
         */
        post: operations["AdditionalBudgetsController_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/services/{id}/additional-budgets/{budgetReferenceId}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rechazar un presupuesto adicional
         * @description Solo el cliente dueño; el monto del servicio no cambia.
         */
        post: operations["AdditionalBudgetsController_reject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/contracts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listar mis contratos
         * @description Contratos donde el usuario autenticado es cliente o profesional.
         */
        get: operations["ContractsController_getMine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/contracts/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener un contrato
         * @description Cliente o profesional del contrato.
         */
        get: operations["ContractsController_getOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/contracts/{referenceId}/sign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Firmar un contrato
         * @description Cliente o profesional del contrato, según a quién le toca. No es una firma digital calificada — ver openspec/specs/service-contracts.md.
         */
        post: operations["ContractsController_sign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/contracts/{referenceId}/pdf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * URL presignada al PDF del contrato firmado
         * @description Cliente, profesional o staff. Solo disponible si status = SIGNED.
         */
        get: operations["ContractsController_getPdf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/budget-options/{referenceId}/generate-contract": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generar un contrato a partir de una opción de presupuesto seleccionada
         * @description Solo el cliente dueño del servicio, y solo si la opción ya fue seleccionada. Idempotente: si ya existe un contrato para esa opción, lo devuelve.
         */
        post: operations["BudgetOptionContractController_generate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/contracts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listado completo de contratos (staff)
         * @description Para soporte y disputas legales.
         */
        get: operations["AdminContractsController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/tips/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener la configuración activa de propinas
         * @description Paraguay-only por ahora — siempre resuelve el default global (sin país por Service/User todavía). Nunca falla: si no hay ninguna config cargada, devuelve un default seguro (habilitadas, opcionales, sugeridas 10/15/20%).
         */
        get: operations["TipConfigController_getConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/tip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener la propina de un pago (si existe) */
        get: operations["PaymentTipController_get"];
        put?: never;
        /**
         * Dejar una propina para un pago ya resuelto
         * @description Solo el cliente dueño del pago, una vez (`payment_id` es único en `tips`), y solo si el pago está PAID/COMPLETED. La propina nunca se fusiona a `Payment.totalAmount` ni entra en el cálculo de comisión de la plataforma — es 100% para el profesional.
         */
        post: operations["PaymentTipController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/audit-logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listado de auditoría del sistema (staff)
         * @description Historial de cambios registrado por los triggers de auditoría de la base de datos.
         */
        get: operations["AdminAuditLogController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/me/deletion-request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Solicitar el borrado de la propia cuenta
         * @description Valida bloqueantes (servicio activo, pago pendiente, contrato sin firmar). Si no hay ninguno, inicia la ventana de gracia configurada. Una cuenta sin verificar se borra de inmediato (borrado lógico, status DELETED).
         */
        post: operations["AccountDeletionController_requestDeletion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/auth/me/deletion-request/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancelar una solicitud de borrado de cuenta activa */
        post: operations["AccountDeletionController_cancelDeletion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/disputes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Historial de disputas de un pago
         * @description Cliente, profesional, o staff con payments.audit:read/admin:all.
         */
        get: operations["PaymentDisputesController_listForPayment"];
        put?: never;
        /**
         * Abrir una disputa sobre un pago
         * @description Solo el cliente o el profesional del pago. Solo un pago COMPLETED/PARTIAL_REFUNDED puede disputarse, y no puede haber otra disputa OPEN/UNDER_REVIEW ya abierta sobre el mismo pago.
         */
        post: operations["PaymentDisputesController_openDispute"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{id}/disputes/{referenceId}/withdraw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retirar una disputa propia
         * @description Solo quien la abrió, y solo mientras siga OPEN (sin staff asignado).
         */
        post: operations["PaymentDisputesController_withdraw"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/disputes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Cola de disputas para staff
         * @description Paginada, filtrable por status. Requiere disputes.adjudication:manage.
         */
        get: operations["AdminDisputesController_listQueue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/disputes/{referenceId}/claim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Tomar una disputa para revisarla
         * @description OPEN -> UNDER_REVIEW. Requiere disputes.adjudication:manage.
         */
        patch: operations["AdminDisputesController_claim"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/disputes/{referenceId}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Adjudicar una disputa
         * @description RESOLVED/REJECTED. Si la resolución es FULL_REFUND/PARTIAL_REFUND, dispara el reembolso (PaymentDbService.executeRefund) dentro de la misma transacción. Requiere disputes.adjudication:manage.
         */
        patch: operations["AdminDisputesController_resolve"];
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payments/{paymentReferenceId}/refund-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Solicitar el reembolso de un pago propio */
        post: operations["RefundRequestsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/refund-requests/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Mis solicitudes de reembolso */
        get: operations["RefundRequestsController_listMine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/refund-requests/{referenceId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancelar una solicitud propia pendiente */
        post: operations["RefundRequestsController_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/refund-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Solicitudes de reembolso (staff) */
        get: operations["AdminRefundRequestsController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/refund-requests/{referenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Detalle de una solicitud (staff) */
        get: operations["AdminRefundRequestsController_getOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/refund-requests/{referenceId}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Aprobar y ejecutar el reembolso */
        post: operations["AdminRefundRequestsController_approve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/admin/refund-requests/{referenceId}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Rechazar la solicitud */
        post: operations["AdminRefundRequestsController_reject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tekoapp-backend/api/v1/payment-gateway/callback/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Callback de la pasarela de pagos (sin JWT)
         * @description Body libre (el de la pasarela). Se localiza el pago por clientReferenceId, se verifica el estado, el monto y la moneda contra la pasarela y recién ahí se pasa a COMPLETED/FAILED. Idempotente. Respuesta fija { received: true }.
         */
        post: operations["PaymentGatewayCallbackController_callback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        CaptchaActionModesDTO: {
            /** @enum {string} */
            payment: "off" | "shadow" | "enforce";
            /** @enum {string} */
            service_create: "off" | "shadow" | "enforce";
        };
        CaptchaActionsDTO: {
            /** @example login */
            login: string;
            /** @example register */
            register: string;
            /** @example reset */
            reset: string;
            /** @example email */
            email: string;
            /** @example payment */
            payment: string;
            /** @example service_create */
            service_create: string;
        };
        CaptchaConfigResponseDTO: {
            /** @enum {string} */
            mode: "off" | "shadow" | "enforce";
            /** @description Modo de las acciones con sesión; independiente de `mode` (cuentas). */
            actionModes: components["schemas"]["CaptchaActionModesDTO"];
            siteKey: string | null;
            /** @description URL base del emisor del captcha. */
            issuer: string | null;
            /** @description Acción con la que pedir el token en cada formulario. */
            actions: components["schemas"]["CaptchaActionsDTO"];
        };
        LoginUserDTO: {
            /**
             * @description Email del usuario.
             * @example user@example.com
             */
            email: string;
            /**
             * Format: password
             * @description Contraseña encriptada del usuario.
             * @example hashedPassword123
             */
            encryptedPassword: string;
            /**
             * @description Mantener la sesion activa.
             * @example true
             */
            rememberMe: boolean;
        };
        LoginUserResponseDTO: {
            /**
             * @description Indica si el login fue exitoso.
             * @example true
             */
            login: boolean;
            /**
             * @description Solo presente si la cuenta tiene MFA: no hay sesión todavía (`login` y `accessToken` ausentes) y hay que completar con `POST /auth/login/mfa`.
             * @example true
             */
            mfaRequired?: boolean;
            /** @description Desafío para `POST /auth/login/mfa`, junto con `mfaRequired`. */
            mfaToken?: string;
            /**
             * @description Token de acceso JWT.
             * @example eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
             */
            accessToken?: string;
            /**
             * @description Token de refresco JWT.
             * @example eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
             */
            refreshToken?: string;
        };
        UnauthorizedException: Record<string, never>;
        LoginMfaDTO: {
            /**
             * @description Desafío devuelto por el login (5 minutos, un solo uso).
             * @example 3q2-7wEXAMPLEtokenOpaco
             */
            mfaToken: string;
            /**
             * @description Código TOTP. Se envía este o `recoveryCode`.
             * @example 123456
             */
            code?: string;
            /**
             * @description Código de recuperación de un solo uso.
             * @example abcde-fgh23
             */
            recoveryCode?: string;
            /**
             * @description Si se omite, vale el enviado en el login.
             * @example true
             */
            rememberMe?: boolean;
        };
        CreatePasswordDTO: {
            /**
             * @description Opcional: el usuario sale del link. Si se envía, debe ser el del link.
             * @example usuario@example.com
             */
            email?: string;
            /**
             * @description Contraseña encriptada
             * @example encryptedPasswordString
             */
            encryptedPassword: string;
            /**
             * @description Token de verificación enviado por email
             * @example eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
             */
            token: string;
        };
        UpdateUserPasswordDTO: {
            /**
             * @description Email del usuario.
             * @example user@example.com
             */
            email: string;
            /**
             * Format: password
             * @description Contraseña actual encriptada del usuario.
             * @example oldPassword123
             */
            encryptedOldPassword: string;
            /**
             * Format: password
             * @description Nueva contraseña encriptada del usuario.
             * @example newPassword456
             */
            encryptedNewPassword: string;
        };
        ChangeExpiredPasswordDTO: {
            /**
             * @description Email del usuario.
             * @example user@example.com
             */
            email: string;
            /**
             * Format: password
             * @description Contraseña actual (expirada) encriptada del usuario.
             * @example oldPassword123
             */
            encryptedOldPassword: string;
            /**
             * Format: password
             * @description Nueva contraseña encriptada del usuario.
             * @example newPassword456
             */
            encryptedNewPassword: string;
        };
        PasswordResponseDTO: {
            /** @description Indica si la operación fue exitosa */
            success: boolean;
            /** @description Mensaje descriptivo del resultado de la operación */
            message: string;
        };
        ForgotUserPasswordDTO: {
            /**
             * @description Token temporal enviado por email para recuperación.
             * @example eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
             */
            token: string;
            /**
             * Format: password
             * @description Nueva contraseña del usuario encriptado.
             * @example newPassword123
             */
            encryptedNewPassword: string;
            /**
             * Format: password
             * @description Confirmación de la nueva contraseña encriptada.
             * @example newPassword123
             */
            encryptedConfirmPassword: string;
        };
        NonceResponseDTO: {
            /**
             * @description Nonce aleatorio (32 chars hex) con TTL corto y de uso único.
             * @example a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4
             */
            nonce: string;
        };
        PublicKeyResponseDTO: {
            /**
             * @description Clave pública RSA en formato PEM.
             * @example -----BEGIN PUBLIC KEY-----
             *     MIIBIjAN...
             *     -----END PUBLIC KEY-----
             */
            publicKeyPem: string;
        };
        MeResponseDTO: {
            /**
             * @description Identificador público del usuario (referenceId).
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            id: string;
            /**
             * @description Email.
             * @example user@example.com
             */
            email: string;
            /**
             * @description Nombre.
             * @example Juan
             */
            firstName: string;
            /**
             * @description Apellido.
             * @example Pérez
             */
            lastName: string;
            /**
             * @description URL pública de la foto de perfil.
             * @example https://cdn.tekoapp.com.py/avatars/abc123.jpg
             */
            avatarUrl?: string | null;
            /**
             * @description Estado del usuario.
             * @example ACTIVE
             */
            status: string;
            /**
             * @description Estado del perfil.
             * @example COMPLETE
             */
            profileStatus: string;
            /**
             * @description Nivel de acceso del usuario.
             * @example 1
             */
            accessLevelId?: number | null;
            /**
             * @description Roles del usuario.
             * @example [
             *       "ADMIN"
             *     ]
             */
            roles: string[];
            /**
             * @description Permisos efectivos del usuario (roles + directos).
             * @example [
             *       "users:read"
             *     ]
             */
            permissions: string[];
            /**
             * @description Tarea 8 (platform-hardening-2026-09): si el email/teléfono de este usuario se exponen en ServiceUserSummaryResponseDTO. Solo presente en la respuesta de PUT /auth/me (lectura fresca de DB tras la edición) — GET /auth/me lee directo del JWT, que no lleva este campo (deliberado: no se tocó el payload del token para esta tarea), así que ahí siempre viene ausente.
             * @example true
             */
            shareContactInfo?: boolean;
        };
        UpdateMeRequestDTO: {
            /** @example Juan */
            firstName?: string;
            /** @example Pérez */
            lastName?: string;
            /** @example +595981234567 */
            phoneNumber?: string;
            /**
             * @description Key de S3 devuelta por el campo `key` de POST /uploads/avatar — este endpoint solo persiste la key, no sube el archivo. La respuesta expone `avatarUrl` (una URL presignada resuelta fresca en el momento de la lectura, nunca la key cruda).
             * @example a1b2c3d4-e5f6.jpg
             */
            avatarKey?: string;
            /**
             * @description Tarea 8 (platform-hardening-2026-09): si el propio usuario permite que su email/teléfono se expongan en ServiceUserSummaryResponseDTO (a quien pueda ver el servicio, ej. el profesional viendo el contacto del cliente). Default true en la base — esto es un opt-out explícito, no un opt-in.
             * @example false
             */
            shareContactInfo?: boolean;
        };
        RefreshTokenResponseDTO: {
            /** @description Mensaje descriptivo del resultado de la operación */
            message: string;
            /** @description Token de acceso actualizado */
            accessToken: string;
        };
        RoleScopeDTO: {
            /** @example merchant-admin */
            name: string;
            /** @example Administrador del comercio */
            description: string | null;
        };
        PermissionScopeDTO: {
            /** @example dashboard:read */
            name: string;
        };
        UserScopeResponseDTO: {
            /**
             * @example {
             *       "id": "123e4567-e89b-12d3-a456-426614174000",
             *       "email": "user@example.com",
             *       "firstName": "John",
             *       "lastName": "Doe",
             *       "status": "ACTIVE",
             *       "profileStatus": "COMPLETE",
             *       "isEmployee": false,
             *       "documentType": "CI",
             *       "documentNumber": "12345678",
             *       "phoneNumber": "+595981234567",
             *       "avatarUrl": null,
             *       "deletionScheduledAt": null
             *     }
             */
            user: Record<string, never>;
            roles: components["schemas"]["RoleScopeDTO"][];
            permissions: components["schemas"]["PermissionScopeDTO"][];
        };
        VerifyEmailDTO: {
            /**
             * @description Valor del parámetro `token` del link de verificación.
             * @example eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
             */
            token: string;
        };
        EmailSendRequestDTO: {
            /**
             * @description Email del usuario.
             * @example user@example.com
             */
            email: string;
        };
        AccountEmailAcceptedResponseDTO: {
            /**
             * @description El pedido se aceptó. No indica que exista una cuenta ni que se haya enviado un correo.
             * @example true
             */
            accepted: boolean;
            /** @description Texto para mostrar, igual en todos los casos */
            message: string;
        };
        SessionResponseDTO: {
            /**
             * @description Identificador público de la sesión.
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            id: string;
            /** @example Mozilla/5.0 */
            userAgent: string | null;
            /** @example 203.0.113.10 */
            ip: string | null;
            /**
             * Format: date-time
             * @description Inicio de la sesión.
             */
            createdAt: string;
            /**
             * Format: date-time
             * @description Último inicio o renovación.
             */
            lastUsedAt: string;
            /**
             * Format: date-time
             * @description Vencimiento de la sesión.
             */
            expiresAt: string;
            /** @description Es la sesión del access token usado. */
            current: boolean;
        };
        RevokedSessionsResponseDTO: {
            /**
             * @description Sesiones cerradas.
             * @example 2
             */
            revoked: number;
        };
        MfaStatusResponseDTO: {
            /** @example true */
            enabled: boolean;
            /** Format: date-time */
            enabledAt: string | null;
            /**
             * @description Códigos de recuperación sin usar.
             * @example 10
             */
            recoveryCodesRemaining: number;
        };
        EnrollMfaRequestDTO: {
            /**
             * Format: password
             * @description Igual que `encryptedPassword` del login: RSA-OAEP de `{ password, nonce }`.
             */
            password: string;
        };
        MfaEnrollmentResponseDTO: {
            /**
             * @description Secreto en base32, para cargarlo a mano.
             * @example JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP
             */
            secret: string;
            /**
             * @description URI para mostrar como QR.
             * @example otpauth://totp/TekoApp:user%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=TekoApp
             */
            otpauthUri: string;
        };
        ConfirmMfaRequestDTO: {
            /**
             * @description Código TOTP vigente.
             * @example 123456
             */
            code: string;
        };
        MfaRecoveryCodesResponseDTO: {
            /**
             * @description Se muestran solo en esta respuesta.
             * @example [
             *       "abcde-fgh23"
             *     ]
             */
            recoveryCodes: string[];
        };
        DisableMfaRequestDTO: {
            /**
             * Format: password
             * @description Igual que `encryptedPassword` del login: RSA-OAEP de `{ password, nonce }`.
             */
            password: string;
            /**
             * @description Código TOTP. Se envía este o `recoveryCode`.
             * @example 123456
             */
            code?: string;
            /** @example abcde-fgh23 */
            recoveryCode?: string;
        };
        RegenerateRecoveryCodesRequestDTO: {
            /**
             * @description Código TOTP vigente.
             * @example 123456
             */
            code: string;
        };
        FileInfoResponseDTO: {
            /** @description Nombre único del archivo en el sistema */
            filename: string;
            /** @description Nombre original del archivo */
            originalname: string;
            /** @description Tipo MIME del archivo */
            mimetype: string;
            /** @description Tamaño en bytes */
            size: number;
            /**
             * @description Clave del objeto en S3
             * @example a1b2c3d4.jpg
             */
            key: string;
            /** @description URL presignada para acceso inmediato al archivo */
            url: string;
        };
        CreateRoleRequestDTO: {
            /**
             * @description Nombre único del rol (formato PascalCase)
             * @example MerchantAdmin
             */
            name: string;
            /**
             * @description Descripción del rol
             * @example Administrador del comercio con acceso completo
             */
            description?: string;
        };
        RoleResponseDTO: {
            /**
             * @description ID del rol
             * @example 1
             */
            id: number;
            /**
             * @description referenceId (UUID) público del rol
             * @example a1b2c3d4-e5f6-7890-abcd-ef1234567890
             */
            referenceId: string;
            /**
             * @description Nombre del rol
             * @example MerchantAdmin
             */
            name: string;
            /**
             * @description Nombre en pantalla del rol
             * @example Administrador de comercio
             */
            displayName: string;
            /**
             * @description Descripción del rol
             * @example Administrador del comercio con acceso completo
             */
            description: string | null;
            /**
             * @description Estado del rol
             * @example true
             */
            isActive: boolean;
            /**
             * Format: date-time
             * @description Fecha de creación
             * @example 2024-01-15T10:30:00Z
             */
            createdAt: string;
            /**
             * @description Usuario que creó el rol
             * @example admin@correo.com.py
             */
            createdBy: string;
            /**
             * Format: date-time
             * @description Fecha de última modificación
             * @example 2024-01-20T14:45:00Z
             */
            lastChangedAt: string | null;
            /**
             * @description Usuario que modificó por última vez
             * @example admin@correo.com.py
             */
            lastChangedBy: string | null;
        };
        RoleListResponseDTO: {
            /** @description Lista de roles */
            roles: components["schemas"]["RoleResponseDTO"][];
            /**
             * @description Total de roles
             * @example 15
             */
            total: number;
            /**
             * @description Roles activos
             * @example 10
             */
            active: number;
            /**
             * @description Roles inactivos
             * @example 5
             */
            inactive: number;
        };
        PermissionSummaryDTO: {
            /**
             * @description ID del permiso
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del permiso
             * @example customers:read
             */
            name: string;
            /**
             * @description Nombre para mostrar del permiso
             * @example Leer clientes
             */
            displayName: string;
            /**
             * @description Descripción del permiso
             * @example Permite leer información de clientes
             */
            description: string | null;
            /**
             * @description Estado del permiso
             * @example true
             */
            isActive: boolean;
        };
        RoleWithPermissionsResponseDTO: {
            /**
             * @description ID del rol
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del rol
             * @example MerchantAdmin
             */
            name: string;
            /**
             * @description Nombre para mostrar del permiso
             * @example Leer clientes
             */
            displayName: string;
            /**
             * @description Descripción del rol
             * @example Administrador del comercio con acceso completo
             */
            description: string | null;
            /**
             * @description Estado del rol
             * @example true
             */
            isActive: boolean;
            /**
             * @description Permisos asignados a este rol
             * @example [
             *       {
             *         "id": 1,
             *         "name": "customers:read",
             *         "description": "Permite leer información de clientes",
             *         "isActive": true
             *       },
             *       {
             *         "id": 2,
             *         "name": "customers:update",
             *         "description": "Permite modificar información de clientes",
             *         "isActive": true
             *       }
             *     ]
             */
            permissions: components["schemas"]["PermissionSummaryDTO"][];
            /**
             * @description Cantidad total de permisos asignados
             * @example 5
             */
            permissionsCount: number;
            /**
             * Format: date-time
             * @description Fecha de creación
             * @example 2024-01-15T10:30:00Z
             */
            createdAt: string;
            /**
             * @description Usuario que creó el rol
             * @example admin@correo.com.py
             */
            createdBy: string;
        };
        UpdateRoleRequestDTO: {
            /**
             * @description Nombre del rol (formato PascalCase)
             * @example MerchantAdmin
             */
            name?: string;
            /**
             * @description Descripción del rol
             * @example Administrador del comercio con acceso completo
             */
            description?: string;
            /**
             * @description Estado del rol (activo/inactivo)
             * @example true
             */
            isActive?: boolean;
        };
        RoleItemDTO: {
            /**
             * @description ID del rol
             * @example 1
             */
            id: number;
        };
        AssignRolesToUserRequestDTO: {
            /**
             * @description Lista de roles a asignar al usuario. Se reemplazarán los roles actuales por estos.
             * @example [
             *       {
             *         "id": 1
             *       },
             *       {
             *         "id": 2
             *       }
             *     ]
             */
            roles: components["schemas"]["RoleItemDTO"][];
        };
        AssignedRoleDTO: {
            /**
             * @description ID del rol
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del rol
             * @example MerchantAdmin
             */
            name: string;
            /**
             * @description Nombre para mostrar del permiso
             * @example Leer clientes
             */
            displayName: string;
            /**
             * @description Si fue asignado exitosamente
             * @example true
             */
            assigned: boolean;
            /**
             * @description Mensaje de estado
             * @example Rol asignado correctamente
             */
            message: string | null;
        };
        UserRoleAssignmentResponseDTO: {
            /**
             * @description Indica si la operación fue exitosa
             * @example true
             */
            success: boolean;
            /**
             * @description ID del usuario
             * @example 10
             */
            userId: number;
            /**
             * @description Email del usuario
             * @example user@correo.com.py
             */
            userEmail: string;
            /**
             * @description Nombre completo del usuario
             * @example Juan Pérez
             */
            userName: string;
            /**
             * @description Detalle de roles asignados
             * @example [
             *       {
             *         "id": 1,
             *         "name": "MerchantAdmin",
             *         "assigned": true,
             *         "message": "Rol asignado correctamente"
             *       }
             *     ]
             */
            roles: components["schemas"]["AssignedRoleDTO"][];
            /**
             * @description Total de roles procesados
             * @example 2
             */
            totalProcessed: number;
            /**
             * @description Roles asignados exitosamente
             * @example 2
             */
            successfulAssignments: number;
            /**
             * @description Roles que fallaron
             * @example 0
             */
            failedAssignments: number;
            /**
             * Format: date-time
             * @description Fecha de la operación
             * @example 2024-01-26T10:30:00Z
             */
            assignedAt: string;
            /**
             * @description Usuario que realizó la asignación
             * @example admin@correo.com.py
             */
            assignedBy: string;
        };
        RoleSummaryDTO: {
            /**
             * @description ID del rol
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del rol
             * @example MerchantAdmin
             */
            name: string;
            /**
             * @description Nombre para mostrar del permiso
             * @example Leer clientes
             */
            displayName: string;
            /**
             * @description Descripción del rol
             * @example Administrador del comercio
             */
            description: string | null;
            /**
             * @description Estado del rol
             * @example true
             */
            isActive: boolean;
        };
        UserWithRolesResponseDTO: {
            /**
             * @description ID del usuario
             * @example 10
             */
            userId: number;
            /**
             * @description Email del usuario
             * @example user@correo.com.py
             */
            email: string;
            /**
             * @description Nombre del usuario
             * @example Juan
             */
            firstName: string;
            /**
             * @description Apellido del usuario
             * @example Pérez
             */
            lastName: string;
            /**
             * @description Roles asignados al usuario
             * @example [
             *       {
             *         "id": 1,
             *         "name": "MerchantAdmin",
             *         "description": "Administrador del comercio",
             *         "isActive": true
             *       }
             *     ]
             */
            roles: components["schemas"]["RoleSummaryDTO"][];
            /**
             * @description Permisos directos del usuario
             * @example [
             *       {
             *         "id": 5,
             *         "name": "reports:export",
             *         "source": "directo"
             *       }
             *     ]
             */
            directPermissions: components["schemas"]["PermissionSummaryDTO"][];
            /**
             * @description Todos los permisos (roles + directos)
             * @example [
             *       {
             *         "id": 1,
             *         "name": "customers:read",
             *         "source": "MerchantAdmin"
             *       },
             *       {
             *         "id": 2,
             *         "name": "customers:update",
             *         "source": "MerchantAdmin"
             *       },
             *       {
             *         "id": 5,
             *         "name": "reports:export",
             *         "source": "directo"
             *       }
             *     ]
             */
            allPermissions: components["schemas"]["PermissionSummaryDTO"][];
            /**
             * @description Cantidad de roles asignados
             * @example 2
             */
            rolesCount: number;
            /**
             * @description Cantidad total de permisos (incluyendo heredados)
             * @example 8
             */
            permissionsCount: number;
        };
        PermissionItemDTO: {
            /**
             * @description ID del permiso
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del permiso (opcional, solo para claridad)
             * @example reports:export
             */
            name?: string;
        };
        AssignPermissionsToUserRequestDTO: {
            /**
             * @description Lista de permisos directos a asignar al usuario
             * @example [
             *       {
             *         "id": 5,
             *         "name": "reports:export"
             *       },
             *       {
             *         "id": 6,
             *         "name": "analytics:read"
             *       }
             *     ]
             */
            permissions: components["schemas"]["PermissionItemDTO"][];
        };
        AssignedPermissionDTO: {
            /**
             * @description ID del permiso
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del permiso
             * @example reports:export
             */
            name: string;
            /**
             * @description Nombre para mostrar del permiso
             * @example Leer clientes
             */
            displayName: string;
            /**
             * @description Si fue asignado exitosamente
             * @example true
             */
            assigned: boolean;
            /**
             * @description Mensaje de estado
             * @example Permiso directo asignado correctamente
             */
            message: string | null;
        };
        UserPermissionAssignmentResponseDTO: {
            /**
             * @description Indica si la operación fue exitosa
             * @example true
             */
            success: boolean;
            /**
             * @description ID del usuario
             * @example 10
             */
            userId: number;
            /**
             * @description Email del usuario
             * @example user@correo.com.py
             */
            userEmail: string;
            /**
             * @description Nombre completo del usuario
             * @example Juan Pérez
             */
            userName: string;
            /**
             * @description Detalle de permisos directos asignados
             * @example [
             *       {
             *         "id": 5,
             *         "name": "reports:export",
             *         "assigned": true,
             *         "message": "Permiso directo asignado correctamente"
             *       }
             *     ]
             */
            permissions: components["schemas"]["AssignedPermissionDTO"][];
            /**
             * @description Total de permisos procesados
             * @example 2
             */
            totalProcessed: number;
            /**
             * @description Permisos asignados exitosamente
             * @example 2
             */
            successfulAssignments: number;
            /**
             * @description Permisos que fallaron
             * @example 0
             */
            failedAssignments: number;
            /**
             * Format: date-time
             * @description Fecha de la operación
             * @example 2024-01-26T10:30:00Z
             */
            assignedAt: string;
            /**
             * @description Usuario que realizó la asignación
             * @example admin@correo.com.py
             */
            assignedBy: string;
        };
        OnboardingUserRequestDTO: {
            /**
             * @description El primer nombre del usuario.
             * @example John
             */
            firstName: string;
            /**
             * @description El apellido del usuario.
             * @example Doe
             */
            lastName: string;
            /**
             * @description El correo electrónico del usuario, que será su identificador único.
             * @example user@example.com
             */
            email: string;
            /**
             * @description El telefono del usuario.
             * @example 0981234567
             */
            phoneNumber: string;
            /**
             * Format: password
             * @description Contraseña del usuario (encriptada con RSA-OAEP).
             * @example Base64EncodedEncryptedPassword==
             */
            password: string;
            /**
             * Format: password
             * @description Confirmación de contraseña del usuario (encriptada con RSA-OAEP).
             * @example Base64EncodedEncryptedPassword==
             */
            confirmPassword: string;
            /**
             * @description Aceptación de términos y condiciones
             * @example true
             */
            acceptTerms: boolean;
        };
        OnboardingUserResponseDTO: {
            /**
             * @description El registro se aceptó. No indica si el correo ya tenía una cuenta.
             * @example true
             */
            accepted: boolean;
            /** @example Te enviamos un correo para continuar. */
            message: string;
        };
        UserResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            referenceId: string;
            /** @example user@example.com */
            email: string;
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            /** @example John */
            firstName: string;
            /** @example Doe */
            lastName: string;
            /** @example 12345678 */
            documentNumber?: string;
            /** @example +595991234567 */
            phoneNumber?: string;
            /**
             * @description URL presignada de la foto de perfil, resuelta fresca en el momento de la respuesta (expira en 900s) — nunca almacenar/cachear este valor, siempre volver a pedirlo.
             * @example https://tekoapp-uploads.s3.amazonaws.com/avatars/abc123.jpg?X-Amz-...
             */
            avatarUrl?: string | null;
            /** @example true */
            isEmployee: boolean;
            /** @example false */
            isLdap: boolean;
            /**
             * Format: date-time
             * @example 2024-06-16T10:20:30Z
             */
            lastLogin: string;
            /** @example admin@example.com */
            createdBy?: string;
            /**
             * Format: date-time
             * @example 2024-06-17T14:00:00Z
             */
            createdAt: string;
            /** @example editor@example.com */
            lastChangedBy?: string;
            /**
             * Format: date-time
             * @example 2024-06-17T14:30:00Z
             */
            lastChangedAt?: string;
            /** @example user+alt@example.com */
            unverifiedEmail?: string;
            /** @example Updated profile picture */
            changedReason?: string;
        };
        PaginationMetaDTO: {
            /** @example 100 */
            total: number;
            /** @example 1 */
            page: number;
            /** @example 10 */
            pageSize: number;
            /** @example 10 */
            totalPages: number;
        };
        UsersListResponseDTO: {
            data: components["schemas"]["UserResponseDTO"][];
            pagination: components["schemas"]["PaginationMetaDTO"];
        };
        EditContextUserResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example aafda-213413-adfasdf */
            referenceId: string;
            /** @example John */
            firstName: string;
            /** @example Doe */
            lastName: string;
            /** @example john.doe@example.com */
            email: string;
            /** @example 1234567 */
            documentNumber?: string;
            /** @example +595972425689 */
            phoneNumber?: string;
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            /** @example false */
            isEmployee: boolean;
            /** @example false */
            isLdap: boolean;
            /** @example Cambios varios */
            changedReason?: string;
        };
        EditContextRoleDTO: {
            /** @example 1 */
            id: number;
            /** @example admin */
            name: string;
            /** @example Usuario estandar */
            displayName?: string;
            /** @example Role con permisos estandar */
            description?: string;
        };
        EditContextRolesResponseDTO: {
            assigned: components["schemas"]["EditContextRoleDTO"][];
            available: components["schemas"]["EditContextRoleDTO"][];
        };
        GetEditContextResponseDTO: {
            user: components["schemas"]["EditContextUserResponseDTO"];
            roles: components["schemas"]["EditContextRolesResponseDTO"];
        };
        EditContextUserDTO: {
            /** @example John */
            firstName: string;
            /** @example Doe */
            lastName: string;
            /** @example user@example.com */
            email: string;
            /** @example 4.123.456 */
            documentNumber?: string;
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            /** @example false */
            isEmployee: boolean;
            /** @example false */
            isLdap: boolean;
            /** @example Corrección de datos */
            changedReason?: string;
        };
        EditContextAccessDTO: {
            /** @example 1 */
            level: number;
            /**
             * @example [
             *       "1",
             *       "2"
             *     ]
             */
            branchCodes: string[];
        };
        UpdateEditContextRequestDTO: {
            user?: components["schemas"]["EditContextUserDTO"];
            /**
             * @example [
             *       1,
             *       2
             *     ]
             */
            roleIds?: number[];
            access?: components["schemas"]["EditContextAccessDTO"];
        };
        UpdateEditContextResponseDTO: {
            /** @example Usuario actualizado correctamente */
            message: string;
        };
        UpdateUserRequestDTO: {
            /**
             * @description El correo electrónico del usuario.
             * @example user@example.com
             */
            email?: string;
            /**
             * @description El primer nombre del usuario.
             * @example John
             */
            firstName?: string;
            /**
             * @description El apellido del usuario.
             * @example Doe
             */
            lastName?: string;
            /**
             * @description Indica si el usuario es un empleado.
             * @example true
             */
            isEmployee?: boolean;
            /**
             * @description Indica si el usuario está autenticado vía LDAP.
             * @example false
             */
            isLdap?: boolean;
            /**
             * @description El estado del usuario.
             * @example ACTIVE
             * @enum {string}
             */
            status?: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            /**
             * @description El número de documento del usuario.
             * @example 12345678
             */
            documentNumber?: string;
            /**
             * @description El número de teléfono del usuario.
             * @example +595991234567
             */
            phoneNumber?: string;
            /**
             * @description Key de S3 de la foto de perfil (campo `key` de POST /uploads/avatar), no una URL.
             * @example a1b2c3d4-e5f6.jpg
             */
            avatarKey?: string;
            /**
             * @description El nivel de acceso del usuario.
             * @example 1
             */
            accessLevelId?: number;
            /**
             * @description El tipo de documento usuario.
             * @example 1
             */
            documentType?: number;
            /**
             * Format: date-time
             * @description La fecha y hora de la última modificación.
             * @example 2024-06-16T10:20:30Z
             */
            lastChangedAt?: string;
            /**
             * @description El usuario que realizó la última modificación.
             * @example admin@example.com
             */
            lastChangedBy?: string;
            /**
             * @description Razón por la cual se realizó la última modificación.
             * @example Cantidad de login fallidos superados
             */
            changedReason?: string;
        };
        ResetUserMfaRequestDTO: {
            /**
             * @description Motivo del restablecimiento; queda en la auditoría
             * @example Perdió el teléfono; identidad verificada por videollamada
             */
            reason: string;
        };
        BlockUserRequestDTO: {
            /**
             * @description Motivo del bloqueo del usuario
             * @example Se detectaron intentos de acceso sospechosos
             */
            reason: string;
        };
        UnblockUserRequestDTO: {
            /**
             * @description Motivo del desbloqueo del usuario
             * @example Se validó identidad y se restableció acceso
             */
            reason: string;
        };
        MfaReencryptResponseDTO: {
            scanned: number;
            reencrypted: number;
            /** @description Secretos que ninguna clave configurada puede descifrar */
            failed: number;
            /** @description Cuentas con códigos de recuperación sin usar que dependen de una clave anterior */
            staleRecoveryCodeAccounts: number;
        };
        CreateProfessionalRequestDTO: {
            /**
             * @description ID de la categoría principal
             * @example 1
             */
            categoryId: number;
            /**
             * @description Descripción del perfil profesional
             * @example Electricista con 10 años de experiencia
             */
            description: string;
            /**
             * @description Tarifa por hora
             * @example 50
             */
            hourlyRate: number;
            /**
             * @description Tarifa fija por servicio
             * @example 200
             */
            fixedRate?: number;
            /**
             * @description Habilidades del profesional
             * @example [
             *       "electricidad",
             *       "iluminación"
             *     ]
             */
            skills?: string[];
            /**
             * @description Certificaciones
             * @example [
             *       "IRAM 2020"
             *     ]
             */
            certifications?: string[];
            /**
             * @description Años de experiencia
             * @example 5
             */
            yearsOfExperience?: number;
        };
        UserSummaryResponseDTO: {
            /** @example c3d4e5f6-a7b8-9012-cdef-123456789012 */
            referenceId: string;
            /** @example Juan */
            firstName: string;
            /** @example Pérez */
            lastName: string;
            /**
             * @description URL presignada de la foto de perfil (expira), o `null` sin foto.
             * @example https://bucket.s3.amazonaws.com/avatars/...
             */
            avatarUrl?: string | null;
            /**
             * @description Solo para el propio profesional, gestión y un cliente con un servicio en curso con él (en ese caso, si el profesional comparte su contacto). En el resto de las vistas la clave no viaja.
             * @example juan@example.com
             */
            email?: string;
            /**
             * @description Mismo criterio que `email`.
             * @example +595981234567
             */
            phoneNumber?: string | null;
        };
        CategorySummaryResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example Plomería */
            name: string;
            /** @example plomeria */
            slug: string;
            /** @example wrench */
            icon?: string;
            /** @example #FF5733 */
            color?: string;
        };
        ProfessionalDetailResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            referenceId: string;
            /** @example 2 */
            categoryId: number;
            /** @example Plomero con 10 años de experiencia */
            description: string;
            /** @example 50000 */
            hourlyRate: number;
            /** @example 200000 */
            fixedRate?: number;
            /**
             * @example [
             *       "plomería",
             *       "gasfitería"
             *     ]
             */
            skills: string[];
            /**
             * @example [
             *       "Certificado SENAI"
             *     ]
             */
            certifications: string[];
            /** @example 10 */
            yearsOfExperience: number;
            /**
             * @example APPROVED
             * @enum {string}
             */
            status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
            /** @example true */
            isAvailable: boolean;
            /** @example false */
            isOnline: boolean;
            /**
             * @example VERIFIED
             * @enum {string}
             */
            verificationStatus: "UNVERIFIED" | "VERIFIED" | "REJECTED";
            /**
             * @description Derivado automáticamente: todos los documentos obligatorios (antecedentes/habilitación) están aprobados y sin vencer. Distinto de verificationStatus (aprobación manual de staff sobre la cuenta) — ver openspec/specs/professional-documents.md.
             * @example true
             */
            requiredDocumentsVerified: boolean;
            /**
             * @description Exacta solo para el propio profesional, un admin o un cliente con un servicio en curso con él; en el resto, aproximada (misma ofuscación que `/locations`). Ver `isLocationApproximate`.
             * @example -25.2637
             */
            currentLatitude?: number | null;
            /**
             * @description Mismo criterio que `currentLatitude`.
             * @example -57.5759
             */
            currentLongitude?: number | null;
            /**
             * @description `true` cuando `currentLatitude`/`currentLongitude` son aproximadas (~200-300 m).
             * @example true
             */
            isLocationApproximate: boolean;
            /** Format: date-time */
            lastLocationUpdate?: string;
            /** @example 42 */
            totalServices: number;
            /** @example 4.8 */
            averageRating: number;
            /** @example 35 */
            totalRatings: number;
            /** Format: date-time */
            createdAt: string;
            /**
             * @description Solo para el propio profesional y gestión.
             * @example true
             */
            isActive?: boolean;
            /**
             * @description Motivo de la última transición de estado (suspensión, rechazo, reactivación). Solo para el propio profesional y gestión.
             * @example Documentación ilegible
             */
            changedReason?: string | null;
            user: components["schemas"]["UserSummaryResponseDTO"];
            category: components["schemas"]["CategorySummaryResponseDTO"];
        };
        PaginationResponseDTO: {
            /**
             * @description Total de elementos encontrados.
             * @example 100
             */
            total: number;
            /**
             * @description Pagina para paginación de resultados (opcional, por defecto 1)
             * @example 1
             */
            page: number;
            /**
             * @description Pagina para paginación de resultados (opcional, por defecto 1).
             * @example 2
             */
            pageSize: number;
            /**
             * @description Total de paginas disponibles.
             * @example 2
             */
            totalPages: number;
        };
        ProfessionalsListResponseDTO: {
            data: components["schemas"]["ProfessionalDetailResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        UpdateProfessionalRequestDTO: {
            /**
             * @description ID de la categoría principal
             * @example 1
             */
            categoryId?: number;
            /** @description Descripción del perfil profesional */
            description?: string;
            /**
             * @description Tarifa por hora
             * @example 50
             */
            hourlyRate?: number;
            /**
             * @description Tarifa fija por servicio
             * @example 200
             */
            fixedRate?: number;
            /** @description Habilidades del profesional */
            skills?: string[];
            /** @description Certificaciones */
            certifications?: string[];
            /**
             * @description Años de experiencia
             * @example 5
             */
            yearsOfExperience?: number;
        };
        UpdateAvailabilityRequestDTO: {
            /**
             * @description Estado de disponibilidad del profesional
             * @example true
             */
            isAvailable: boolean;
        };
        UpdateProfessionalLocationRequestDTO: {
            /**
             * @description Latitud actual
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Longitud actual
             * @example -57.5759
             */
            longitude: number;
        };
        ServiceSummaryResponseDTO: {
            /** @example uuid-string */
            id: string;
            /** @example Instalación de tuberías */
            title: string;
            /** @example Reparación completa del sistema de agua */
            description: string;
            /**
             * @example COMPLETED
             * @enum {string}
             */
            status: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
            /** @example 150000 */
            totalAmount?: number;
            /** @example 145000 */
            finalAmount?: number;
            /** Format: date-time */
            scheduledAt?: string;
            /** Format: date-time */
            createdAt: string;
        };
        ProfessionalServicesListResponseDTO: {
            data: components["schemas"]["ServiceSummaryResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ReviewAuthorResponseDTO: {
            /** @example Juan */
            firstName: string;
            /** @example Pérez */
            lastName: string;
        };
        ReviewSummaryResponseDTO: {
            /** @example uuid-string */
            id: string;
            /**
             * @description null cuando la reseña es anónima y quien consulta no es el autor
             * @example 3
             */
            userId: number | null;
            /** @example 4.5 */
            rating: number;
            /** @example Excelente trabajo, muy puntual */
            review?: string;
            /**
             * @example CLIENT_TO_PROFESSIONAL
             * @enum {string}
             */
            type: "CLIENT_TO_PROFESSIONAL" | "PROFESSIONAL_TO_CLIENT";
            /** @example false */
            isAnonymous: boolean;
            /** Format: date-time */
            createdAt: string;
            user?: components["schemas"]["ReviewAuthorResponseDTO"] | null;
        };
        ProfessionalReviewsListResponseDTO: {
            data: components["schemas"]["ReviewSummaryResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ProfessionalStatsResponseDTO: {
            /** @example 42 */
            totalServices: number;
            /** @example 38 */
            completedServices: number;
            /** @example 5700000 */
            totalEarnings: number;
            /** @example 4.8 */
            averageRating: number;
            /** @example 35 */
            totalRatings: number;
        };
        AdminProfessionalListItemDTO: {
            /** @example 10 */
            id: number;
            /** Format: uuid */
            referenceId: string;
            /** Format: uuid */
            userReferenceId: string;
            firstName: string;
            lastName: string;
            email: string;
            documentNumber: string | null;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
            categoryName: string;
            /** @description Falso mientras est� suspendido o dado de baja */
            isActive: boolean;
            /** Format: date-time */
            createdAt: string;
        };
        AdminProfessionalsListResponseDTO: {
            data: components["schemas"]["AdminProfessionalListItemDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        StatusHistoryActorDTO: {
            /** @description referenceId del usuario o del staff que hizo el cambio (null si no quedó registrado) */
            referenceId: string | null;
            /** @example Ada Lovelace */
            name: string | null;
            email: string | null;
        };
        ProfessionalStatusHistoryItemDTO: {
            /** @description id del registro de auditoría (string) */
            id: string;
            /** @enum {string} */
            action: "VERIFY" | "REJECT" | "SUSPEND" | "REACTIVATE" | "STATUS_CHANGE";
            /** @enum {string} */
            fromStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
            /** @enum {string} */
            toStatus: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
            reason: string | null;
            /** Format: date-time */
            changedAt: string;
            actor: components["schemas"]["StatusHistoryActorDTO"];
            ipAddress: string | null;
            userAgent: string | null;
        };
        ProfessionalStatusHistoryResponseDTO: {
            data: components["schemas"]["ProfessionalStatusHistoryItemDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        VerifyProfessionalRequestDTO: {
            /**
             * @description true = verificado, false = rechazado
             * @example true
             */
            isVerified: boolean;
            /**
             * @description Nota del proceso de verificación. Opcional al verificar (isVerified=true), obligatoria al rechazar (isVerified=false). Queda en la auditoría.
             * @example Documentos válidos
             */
            notes?: string;
        };
        SuspendProfessionalRequestDTO: {
            /**
             * @description Motivo de la suspensión
             * @example Conducta inapropiada reportada
             */
            reason: string;
        };
        ReactivateProfessionalRequestDTO: {
            /**
             * @description Motivo de la reactivación (obligatorio, queda en la auditoría)
             * @example Apelación aceptada tras revisar el caso
             */
            reason: string;
        };
        CreateNotificationRequestDTO: {
            /**
             * @description Título descriptivo de la notificación
             * @example Nueva solicitud de servicio
             */
            title: string;
            /**
             * @description Cuerpo detallado del mensaje de la notificación
             * @example El cliente Juan Pérez ha solicitado un servicio de plomería.
             */
            message: string;
            /**
             * @description Tipo o categoría de la notificación para segmentación
             * @example service_request
             * @enum {string}
             */
            type: "service_request" | "service_accepted" | "service_rejected" | "service_completed" | "service_cancelled" | "budget_options_ready" | "budget_option_selected" | "budget_additional_sent" | "budget_additional_answered" | "contract_created" | "contract_awaiting_signature" | "contract_signed" | "payment_refunded" | "refund_request_approved" | "refund_request_rejected" | "document_approved" | "document_rejected" | "dispute_opened" | "dispute_resolved" | "account_deletion_requested" | "account_deletion_cancelled" | "professional_verified" | "professional_verification_rejected" | "professional_suspended" | "payment_received" | "payment_collected" | "rating_received" | "promotion" | "system" | "document_expired";
            /**
             * @description Objeto con datos dinámicos requeridos por el cliente (Payload útil)
             * @example {
             *       "requestId": "c52b5212-db5e-4ef5-9614-726614174000",
             *       "price": 45000
             *     }
             */
            data?: Record<string, never>;
            /**
             * @description Canales específicos de distribución y despacho para la notificación
             * @default [
             *       "in_app"
             *     ]
             * @example [
             *       "in_app",
             *       "push",
             *       "email"
             *     ]
             */
            channels: string[];
            /**
             * @description Metadatos adicionales de auditoría o traza técnica
             * @example {
             *       "ip": "192.168.1.1",
             *       "device": "iOS"
             *     }
             */
            metadata?: Record<string, never>;
        };
        NotificationResponseDTO: {
            /**
             * @description ID de la notificación
             * @example 6481fc923fbc4a3a6c23e801
             */
            id: string;
            /**
             * @description ID del usuario destino
             * @example 6481fc923fbc4a3a6c23e802
             */
            userId: string;
            /**
             * @description Título de la notificación
             * @example Pago Recibido
             */
            title: string;
            /**
             * @description Mensaje de la notificación
             * @example Tu pago ha sido procesado exitosamente.
             */
            message: string;
            /**
             * @example payment_received
             * @enum {string}
             */
            type: "service_request" | "service_accepted" | "service_rejected" | "service_completed" | "service_cancelled" | "budget_options_ready" | "budget_option_selected" | "budget_additional_sent" | "budget_additional_answered" | "contract_created" | "contract_awaiting_signature" | "contract_signed" | "payment_refunded" | "refund_request_approved" | "refund_request_rejected" | "document_approved" | "document_rejected" | "dispute_opened" | "dispute_resolved" | "account_deletion_requested" | "account_deletion_cancelled" | "professional_verified" | "professional_verification_rejected" | "professional_suspended" | "payment_received" | "payment_collected" | "rating_received" | "promotion" | "system" | "document_expired";
            /**
             * @example read
             * @enum {string}
             */
            status: "pending" | "sent" | "read" | "failed";
            /**
             * @description Canales asignados
             * @example [
             *       "in_app"
             *     ]
             */
            channels: string[];
            /** @description Payload con datos extras */
            data?: Record<string, never>;
            /**
             * Format: date-time
             * @description Fecha de lectura
             * @example 2026-06-07T22:30:00.000Z
             */
            readAt?: string;
            /**
             * Format: date-time
             * @description Fecha de envío
             * @example 2026-06-07T22:25:00.000Z
             */
            sentAt?: string;
            /**
             * Format: date-time
             * @description Fecha de creación
             * @example 2026-06-07T22:24:00.000Z
             */
            createdAt: string;
        };
        UnreadCountResponseDTO: {
            /**
             * @description Cantidad consolidada de notificaciones pendientes de lectura
             * @example 5
             */
            count: number;
        };
        VapidPublicKeyResponseDTO: {
            /**
             * @description Clave pública VAPID — la usa el frontend en pushManager.subscribe({ applicationServerKey })
             * @example BOZRpAjqLURvFBkW-7jiWpzFRiOULwH-MZ-6zBNw5g5-pTKrDbSZHzCfetZ-qFXTqsWz6FosItuxzdwIN0TY6q4
             */
            publicKey: string;
        };
        PushSubscriptionKeysDTO: {
            /**
             * @description Clave pública P-256 de la suscripción (cifrado del payload)
             * @example BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM
             */
            p256dh: string;
            /**
             * @description Secreto de autenticación de la suscripción
             * @example tBHItJI5svbpez7KI4CCXg
             */
            auth: string;
        };
        CreatePushSubscriptionRequestDTO: {
            /**
             * @description URL única del endpoint del navegador para este dispositivo/sesión
             * @example https://fcm.googleapis.com/fcm/send/abc123
             */
            endpoint: string;
            /** @description Claves de cifrado de la suscripción */
            keys: components["schemas"]["PushSubscriptionKeysDTO"];
            /**
             * @description User-Agent del navegador al momento de suscribirse (informativo, para soporte)
             * @example Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
             */
            userAgent?: string;
        };
        PushSubscriptionResponseDTO: {
            /**
             * @description Identificador público de la suscripción
             * @example a3f1e9b2-4c3d-4e5f-8a9b-1c2d3e4f5a6b
             */
            referenceId: string;
            /**
             * @description Endpoint del navegador registrado
             * @example https://fcm.googleapis.com/fcm/send/abc123
             */
            endpoint: string;
            /**
             * Format: date-time
             * @description Fecha de creación de la suscripción
             */
            createdAt: string;
        };
        CreateFcmTokenRequestDTO: {
            /**
             * @description Token FCM del dispositivo (retornado por firebase_messaging/getToken())
             * @example dGVzdC1mY20tdG9rZW4tZXhhbXBsZQ
             */
            token: string;
            /**
             * @description Plataforma que registra el token
             * @example ANDROID
             * @enum {string}
             */
            deviceType: "WEB" | "ANDROID" | "IOS";
        };
        FcmTokenResponseDTO: {
            /**
             * @description Identificador público del token
             * @example a3f1e9b2-4c3d-4e5f-8a9b-1c2d3e4f5a6b
             */
            referenceId: string;
            /**
             * @description Plataforma del dispositivo
             * @enum {string}
             */
            deviceType: "WEB" | "ANDROID" | "IOS";
            /**
             * Format: date-time
             * @description Fecha de registro del token
             */
            createdAt: string;
        };
        NotificationPreferenceItemResponseDTO: {
            /**
             * @example promotion
             * @enum {string}
             */
            type: "service_request" | "service_accepted" | "service_rejected" | "service_completed" | "service_cancelled" | "budget_options_ready" | "budget_option_selected" | "budget_additional_sent" | "budget_additional_answered" | "contract_created" | "contract_awaiting_signature" | "contract_signed" | "payment_refunded" | "refund_request_approved" | "refund_request_rejected" | "document_approved" | "document_rejected" | "dispute_opened" | "dispute_resolved" | "account_deletion_requested" | "account_deletion_cancelled" | "professional_verified" | "professional_verification_rejected" | "professional_suspended" | "payment_received" | "payment_collected" | "rating_received" | "promotion" | "system" | "document_expired";
            /**
             * @description false si el usuario desactivó explícitamente este tipo.
             * @example true
             */
            enabled: boolean;
        };
        NotificationPreferencesResponseDTO: {
            /** @description Un ítem por cada valor de NotificationType — no solo los que el usuario desactivó, para que el frontend pueda pintar todos los switches sin tener que conocer el catálogo completo. */
            preferences: components["schemas"]["NotificationPreferenceItemResponseDTO"][];
        };
        UpdateNotificationPreferenceRequestDTO: {
            /**
             * @description Tipo de notificación cuya preferencia se está cambiando.
             * @example promotion
             * @enum {string}
             */
            type: "service_request" | "service_accepted" | "service_rejected" | "service_completed" | "service_cancelled" | "budget_options_ready" | "budget_option_selected" | "budget_additional_sent" | "budget_additional_answered" | "contract_created" | "contract_awaiting_signature" | "contract_signed" | "payment_refunded" | "refund_request_approved" | "refund_request_rejected" | "document_approved" | "document_rejected" | "dispute_opened" | "dispute_resolved" | "account_deletion_requested" | "account_deletion_cancelled" | "professional_verified" | "professional_verification_rejected" | "professional_suspended" | "payment_received" | "payment_collected" | "rating_received" | "promotion" | "system" | "document_expired";
            /**
             * @description true = el usuario quiere seguir recibiendo este tipo; false = lo desactivó. Se guarda por switch (auto-save), no hace falta mandar el resto de las preferencias.
             * @example false
             */
            enabled: boolean;
        };
        CreateServiceRequestDTO: {
            /** @description Título del servicio */
            title: string;
            /** @description Descripción detallada del servicio */
            description: string;
            /** @description ID de la categoría del servicio (Int) */
            categoryId: number;
            /** @description ID del tipo de servicio (Int) */
            serviceTypeId: number;
            /** @description Horas estimadas (para servicios por hora) */
            estimatedHours?: number;
            /** @description Tarifa por hora */
            hourlyRate?: number;
            /** @description Precio fijo */
            fixedPrice?: number;
            /** @description Latitud de la ubicación del servicio */
            latitude: number;
            /** @description Longitud de la ubicación del servicio */
            longitude: number;
            /** @description Dirección del servicio */
            address: string;
            /** @description Notas adicionales */
            additionalNotes?: string;
            /** @description URLs de imágenes del servicio */
            images?: string[];
            /** @description Indica si el servicio es urgente */
            isUrgent?: boolean;
            /** @description Fecha y hora programada para el servicio */
            scheduledAt?: string;
        };
        ServiceUserSummaryResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            referenceId: string;
            /**
             * @description Solo en la vista completa (cliente dueño, profesional asignado, admin) y si el dueño de esta cuenta comparte su contacto (`shareContactInfo`). En el resto de los casos la clave no viaja (no `null`). Ver services-response.helper.ts.
             * @example juan@example.com
             */
            email?: string;
            /** @example Juan */
            firstName: string;
            /** @example Pérez */
            lastName: string;
            /**
             * @description Mismo criterio de ausencia condicional que `email` (tarea 8).
             * @example +595981234567
             */
            phoneNumber?: string;
        };
        ServiceProfessionalSummaryResponseDTO: {
            /** @example 2 */
            id: number;
            /** @example b2c3d4e5-f6a7-8901-bcde-f12345678901 */
            referenceId: string;
            user: components["schemas"]["ServiceUserSummaryResponseDTO"];
        };
        ServiceCategorySummaryResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example Plomería */
            name: string;
            /** @example plomeria */
            slug: string;
            /** @example wrench */
            icon?: string;
            /** @example #FF5733 */
            color?: string;
        };
        ServiceRequestProfessionalUserResponseDTO: {
            /** @example 7 */
            id: number;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            referenceId: string;
            /** @example Juan */
            firstName: string;
            /** @example Pérez */
            lastName: string;
        };
        ServiceRequestProfessionalResponseDTO: {
            /** @example 2 */
            id: number;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            referenceId: string;
            /** @description Nombre del profesional que oferta (DEF-BE-054). Sin email ni teléfono. */
            user?: components["schemas"]["ServiceRequestProfessionalUserResponseDTO"];
        };
        ServiceRequestDetailResponseDTO: {
            /**
             * @description ID interno secuencial — solo para ordenamiento, nunca para consultar/rutear
             * @example 42
             */
            id: number;
            /** @example b72c6323-ec6f-5fg6-a725-837725285111 */
            referenceId: string;
            /** @example a63b5212-db5e-4ef5-9614-726614174000 */
            serviceId: string;
            /** @example 2 */
            professionalId: number;
            /**
             * @example PENDING
             * @enum {string}
             */
            status: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";
            /** @example 120000 */
            proposedPrice?: number;
            /** @example 3 */
            proposedHours?: number;
            /** @example Puedo atenderle esta tarde */
            message?: string;
            /** @description Profesional autor de la oferta (solo en el listado). */
            professional?: components["schemas"]["ServiceRequestProfessionalResponseDTO"];
            /** Format: date-time */
            createdAt: string;
        };
        ServiceDetailResponseDTO: {
            /**
             * @description ID interno secuencial — solo para ordenamiento, nunca para consultar/rutear
             * @example 42
             */
            id: number;
            /** @example a63b5212-db5e-4ef5-9614-726614174000 */
            referenceId: string;
            /** @example 1 */
            userId: number;
            /** @example 2 */
            professionalId?: number;
            /** @example 3 */
            categoryId: number;
            /** @example 4 */
            serviceTypeId: number;
            /** @example Reparación de cañería */
            title: string;
            /** @example Se necesita reparar una cañería rota en el baño */
            description: string;
            /**
             * @example PENDING
             * @enum {string}
             */
            status: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
            /** @example 2.5 */
            estimatedHours?: number;
            /** @example 2 */
            actualHours?: number;
            /** @example 50000 */
            hourlyRate?: number;
            /** @example 150000 */
            fixedPrice?: number;
            /** @example 125000 */
            totalAmount?: number;
            /** @example 100000 */
            finalAmount?: number;
            /**
             * @description Exacta para el cliente dueño, el profesional asignado y admin; aproximada (~200-300 m, misma ofuscación que `/locations`) en el marketplace. Ver `isLocationApproximate`.
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Mismo criterio que `latitude`.
             * @example -57.5759
             */
            longitude: number;
            /**
             * @description Completa para el cliente dueño, el profesional asignado y admin; en el marketplace, reducida a barrio/ciudad (sin calle ni número).
             * @example Av. España 1234, Villa Morra, Asunción
             */
            address: string;
            /**
             * @description `true` en la vista de marketplace: `latitude`/`longitude` aproximadas y `address` reducida.
             * @example false
             */
            isLocationApproximate: boolean;
            /** @example Tocar el timbre del primer piso */
            additionalNotes?: string;
            /**
             * @example [
             *       "https://example.com/img1.jpg"
             *     ]
             */
            images: string[];
            /** @example false */
            isUrgent: boolean;
            /** Format: date-time */
            scheduledAt?: string;
            /** Format: date-time */
            startedAt?: string;
            /** Format: date-time */
            completedAt?: string;
            /** Format: date-time */
            cancelledAt?: string;
            /** @example El cliente canceló */
            cancellationReason?: string;
            /** Format: date-time */
            createdAt: string;
            users: components["schemas"]["ServiceUserSummaryResponseDTO"];
            professional?: components["schemas"]["ServiceProfessionalSummaryResponseDTO"];
            category?: components["schemas"]["ServiceCategorySummaryResponseDTO"];
            /** @description Solo en el detalle: el cliente dueño y admin ven todas las ofertas; un profesional, solo la suya. */
            requests?: components["schemas"]["ServiceRequestDetailResponseDTO"][];
        };
        ServicesListResponseDTO: {
            /** @description Lista de servicios */
            data: components["schemas"]["ServiceDetailResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ServiceStatsResponseDTO: {
            /** @example 15 */
            total: number;
            /** @example 5 */
            pending: number;
            /** @example 3 */
            inProgress: number;
            /** @example 6 */
            completed: number;
            /** @example 1 */
            cancelled: number;
            /** @example 750000 */
            totalEarnings: number;
        };
        UpdateServiceRequestDTO: {
            /** @description Título del servicio */
            title?: string;
            /** @description Descripción detallada del servicio */
            description?: string;
            /** @description ID de la categoría del servicio (Int) */
            categoryId?: number;
            /** @description ID del tipo de servicio (Int) */
            serviceTypeId?: number;
            /** @description Horas estimadas (para servicios por hora) */
            estimatedHours?: number;
            /** @description Tarifa por hora */
            hourlyRate?: number;
            /** @description Precio fijo */
            fixedPrice?: number;
            /** @description Latitud de la ubicación del servicio */
            latitude?: number;
            /** @description Longitud de la ubicación del servicio */
            longitude?: number;
            /** @description Dirección del servicio */
            address?: string;
            /** @description Notas adicionales */
            additionalNotes?: string;
            /** @description URLs de imágenes del servicio */
            images?: string[];
            /** @description Indica si el servicio es urgente */
            isUrgent?: boolean;
            /** @description Fecha y hora programada para el servicio */
            scheduledAt?: string;
        };
        CancelServiceRequestDTO: {
            /**
             * @description Motivo de la cancelación
             * @example El cliente canceló la solicitud
             */
            reason: string;
        };
        CreateServiceRequestRequestDTO: {
            /** @description Precio propuesto por el profesional */
            proposedPrice?: number;
            /** @description Horas propuestas por el profesional */
            proposedHours?: number;
            /** @description Mensaje del profesional al cliente */
            message?: string;
        };
        ServiceRequestsListResponseDTO: {
            /** @description Lista de solicitudes del servicio */
            data: components["schemas"]["ServiceRequestDetailResponseDTO"][];
        };
        RespondServiceRequestRequestDTO: {
            /**
             * @description Estado de la respuesta
             * @enum {string}
             */
            status: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";
            /** @description Razón del rechazo (si aplica) */
            reason?: string;
        };
        ServiceTypeResponseDTO: {
            /** @example 1 */
            id: number;
            /** @example Instalación */
            name: string;
        };
        UpdateLocationRequestDTO: {
            /**
             * @description Latitud de la ubicación actual
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Longitud de la ubicación actual
             * @example -57.5759
             */
            longitude: number;
            /**
             * @description Precisión de la ubicación en metros
             * @example 10
             */
            accuracy?: number;
            /**
             * @description Velocidad del movimiento en m/s
             * @example 5.2
             */
            speed?: number;
            /**
             * @description Dirección del movimiento en grados
             * @example 180
             */
            heading?: number;
        };
        SetOnlineStatusRequestDTO: {
            /**
             * @description Nuevo estado online del profesional autenticado
             * @example true
             */
            isOnline: boolean;
        };
        NearbyProfessionalResponseDTO: {
            /**
             * @description ID interno — solo para ordenamiento
             * @example 5
             */
            id: number;
            /**
             * @description UUID público del profesional
             * @example e2c1a6b0-4c2f-4b7a-9c1d-3f6a9b2e7d10
             */
            referenceId: string;
            /**
             * @description ID de categoría del profesional
             * @example 3
             */
            categoryId: number;
            /**
             * @description Descripción del profesional
             * @example Plomero
             */
            description: string;
            /**
             * @description Tarifa por hora
             * @example 50000
             */
            hourlyRate: number;
            /**
             * @description Latitud APROXIMADA (ofuscada ~200-300 m, determinista por día)
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Longitud APROXIMADA (ofuscada ~200-300 m, determinista por día)
             * @example -57.5759
             */
            longitude: number;
            /**
             * @description Distancia en km calculada sobre la posición aproximada
             * @example 2.34
             */
            distanceKm: number;
            /**
             * @description Disponible para tomar servicios
             * @example true
             */
            isAvailable: boolean;
            /**
             * @description Conectado en tiempo real
             * @example true
             */
            isOnline: boolean;
            /**
             * @description Calificación promedio
             * @example 4.5
             */
            averageRating: number;
        };
        ProfessionalLocationResponseDTO: {
            /**
             * @description Latitud geográfica registrada
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Longitud geográfica registrada
             * @example -57.5759
             */
            longitude: number;
            /**
             * Format: date-time
             * @description Última estampa de tiempo en la que mutó la coordenada
             * @example 2026-06-07T22:15:30.000Z
             */
            lastUpdate?: string;
        };
        OnlineCountResponseDTO: {
            /**
             * @description Cantidad total consolidada de profesionales activos en línea
             * @example 42
             */
            count: number;
        };
        AreaProfessionalResponseDTO: {
            /**
             * @description ID interno — solo para ordenamiento
             * @example 5
             */
            id: number;
            /**
             * @description UUID público del profesional
             * @example e2c1a6b0-4c2f-4b7a-9c1d-3f6a9b2e7d10
             */
            referenceId: string;
            /**
             * @description ID de categoría del profesional
             * @example 3
             */
            categoryId: number;
            /**
             * @description Descripción del profesional
             * @example Plomero
             */
            description: string;
            /**
             * @description Tarifa por hora
             * @example 50000
             */
            hourlyRate: number;
            /**
             * @description Latitud APROXIMADA (ofuscada ~200-300 m, determinista por día)
             * @example -25.2637
             */
            latitude: number;
            /**
             * @description Longitud APROXIMADA (ofuscada ~200-300 m, determinista por día)
             * @example -57.5759
             */
            longitude: number;
            /**
             * @description Disponible para tomar servicios
             * @example true
             */
            isAvailable: boolean;
            /**
             * @description Conectado en tiempo real
             * @example true
             */
            isOnline: boolean;
            /**
             * @description Calificación promedio
             * @example 4.5
             */
            averageRating: number;
        };
        DistanceResponseDTO: {
            /**
             * @description Métrica escalar lineal resultante calculada
             * @example 4.85
             */
            distance: number;
            /**
             * @description Unidad de medida estándar de la respuesta
             * @example km
             */
            unit: string;
        };
        CreateRealtimeTicketResponseDTO: {
            /**
             * @description Ticket opaco de un solo uso para `auth.ticket` del WebSocket
             * @example q3XkP0v9m2b7s1tYwZ4cJ8nR6aH5dL0eF2gU9iK7oAs
             */
            ticket: string;
            /**
             * @description Vida del ticket en segundos
             * @example 60
             */
            expiresIn: number;
        };
        PaymentDetailsDto: {
            /**
             * @description Últimos 4 dígitos de la tarjeta
             * @example 1234
             */
            cardLast4?: string;
            /**
             * @description Marca de la tarjeta
             * @example visa
             */
            cardBrand?: string;
            /**
             * @description Mes de expiración de la tarjeta
             * @example 12
             */
            cardExpMonth?: number;
            /**
             * @description Año de expiración de la tarjeta
             * @example 2025
             */
            cardExpYear?: number;
            /**
             * @description Nombre del titular de la tarjeta
             * @example Juan Pérez
             */
            cardholderName?: string;
            /**
             * @description Nombre del banco
             * @example Banco Santander
             */
            bankName?: string;
            /**
             * @description Tipo de cuenta bancaria
             * @example checking
             */
            accountType?: string;
            /**
             * @description Últimos 4 dígitos de la cuenta bancaria
             * @example 5678
             */
            accountLast4?: string;
            /**
             * @description Número de ruta bancaria
             * @example 123456789
             */
            routingNumber?: string;
            /**
             * @description Tipo de wallet digital
             * @example paypal
             */
            walletType?: string;
            /**
             * @description Email del wallet digital
             * @example usuario@paypal.com
             */
            walletEmail?: string;
            /**
             * @description Dirección de crypto
             * @example 0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
             */
            cryptoAddress?: string;
            /**
             * @description Red de crypto
             * @example ethereum
             */
            cryptoNetwork?: string;
        };
        CreatePaymentDto: {
            /**
             * @description ID del profesional que recibirá el pago
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            professionalId: string;
            /**
             * @description ID (UUID público) del servicio a pagar
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            serviceId: string;
            /**
             * @deprecated
             * @description OPCIONAL y deprecado: el monto lo calcula el SERVIDOR (precio acordado del servicio — finalAmount, oferta aceptada o precio fijo — menos el descuento de la promoción validada). Si se envía y no coincide con el calculado se responde 409 PAYMENT_AMOUNT_MISMATCH (details.expectedAmount). Nunca se usa como fuente del monto.
             * @example 100
             */
            amount?: number;
            /**
             * @description Código de la promoción ya aplicada con POST /promotions/apply sobre este servicio. El servidor descuenta lo que esa aplicación registró; si no hubo aplicación (o el precio cambió desde entonces) responde 409 PAYMENT_PROMOTION_NOT_APPLICABLE.
             * @example PROMO2025
             */
            promotionCode?: string;
            /**
             * @description Método de pago
             * @example CREDIT_CARD
             * @enum {string}
             */
            paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @description Proveedor de pagos
             * @example STRIPE
             * @enum {string}
             */
            paymentProvider: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /**
             * @description ID del método de pago guardado (opcional)
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            paymentMethodId?: string;
            /**
             * @description Descripción del pago
             * @example Pago por servicio de plomería - Reparación de caño
             */
            description?: string;
            /** @description Detalles del método de pago */
            paymentDetails?: components["schemas"]["PaymentDetailsDto"];
            /**
             * @description Si es un pago recurrente
             * @default false
             * @example false
             */
            isRecurring: boolean;
            /**
             * @description Intervalo de recurrencia (monthly, weekly, etc.)
             * @example monthly
             */
            recurringInterval?: string;
            /**
             * @description Código de moneda ISO 4217
             * @example USD
             */
            currencyCode: string;
            /**
             * @description Metadatos adicionales
             * @example {
             *       "platform": "mobile",
             *       "appVersion": "1.2.0"
             *     }
             */
            metadata?: Record<string, never>;
        };
        TipResponseDTO: {
            /** @example a63b5212-db5e-4ef5-9614-726614174000 */
            referenceId: string;
            /**
             * @example PERCENTAGE
             * @enum {string}
             */
            mode: "PERCENTAGE" | "FIXED" | "FREE";
            /**
             * @description Solo poblado cuando mode=PERCENTAGE.
             * @example 10
             */
            percentage?: number | null;
            /**
             * @description Monto final de la propina — 100% para el profesional, nunca entra en el cálculo de comisión de la plataforma.
             * @example 15000
             */
            amount: number;
            /** @example PYG */
            currencyCode: string;
            /** Format: date-time */
            createdAt: string;
        };
        RefundOutcomeResponseDTO: {
            /** @description referenceId de la transacción de reembolso */
            transactionId: string;
            /** @example 50000 */
            amount: number;
            /**
             * @description GATEWAY: lo ejecutó la pasarela. MANUAL: queda PENDING hasta que staff confirme la transferencia.
             * @enum {string}
             */
            method: "GATEWAY" | "MANUAL";
            /**
             * @description Solo si method=MANUAL: PROVIDER_NO_PARTIAL | PROVIDER_NO_FULL_REFUND | PROVIDER_NO_MULTIPLE | OUTSIDE_REFUND_WINDOW | NOT_PROCESSED_BY_GATEWAY | MISSING_GATEWAY_REFERENCE
             * @example PROVIDER_NO_PARTIAL
             */
            reason?: string;
            /** @enum {string} */
            status: "COMPLETED" | "PENDING_MANUAL";
        };
        PaymentDetailResponseDTO: {
            /**
             * @description ID interno secuencial — solo para ordenamiento, nunca para consultar/rutear
             * @example 42
             */
            id: number;
            /** @example f47ac10b-58cc-4372-a567-0e02b2c3d479 */
            referenceId: string;
            /** @example 1 */
            userId: number;
            /** @example 5 */
            professionalId: number;
            /**
             * @description ID (UUID público) del servicio pagado
             * @example a63b5212-db5e-4ef5-9614-726614174000
             */
            serviceId: string;
            /** @example 150000 */
            amount: number;
            /** @description Propina dejada para este pago, si existe — nunca fusionada a `totalAmount` ni a la comisión de la plataforma. Ver `GET/POST /payments/:id/tip`. */
            tip?: components["schemas"]["TipResponseDTO"] | null;
            /** @example PYG */
            currencyCode: string;
            /** @example 4350 */
            fee: number;
            /** @example 32262 */
            tax: number;
            /** @example 186612 */
            totalAmount: number;
            /**
             * @example PENDING
             * @enum {string}
             */
            status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            /**
             * @example CREDIT_CARD
             * @enum {string}
             */
            paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @example STRIPE
             * @enum {string}
             */
            paymentProvider: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /** @example txn-uuid-abc */
            transactionId: string;
            /** @example pi_stripe_123 */
            externalTransactionId?: string;
            /** @example Servicio de plomería */
            description?: string;
            paymentDetails?: Record<string, never>;
            metadata?: Record<string, never>;
            /** Format: date-time */
            processedAt?: string;
            /** Format: date-time */
            failedAt?: string;
            /** Format: date-time */
            paidAt?: string;
            failureReason?: string;
            refundDetails?: Record<string, never>;
            /**
             * @description Pasarela que procesa el cobro (null = aún sin sesión de checkout)
             * @example dinelco
             */
            gatewayProvider?: string | null;
            /** @description Solo en la respuesta de POST /payments/:id/refund */
            refund?: components["schemas"]["RefundOutcomeResponseDTO"];
            /**
             * @description Comisión de plataforma en moneda (PYG). Se calcula con PlatformCommissionConfig.percentage en PUNTOS PORCENTUALES (5 = 5 %): 100.000 * 5 / 100 = 5.000, más fixedAmount y con min/max (DEF-BE-051).
             * @example 5000
             */
            platformFee: number;
            /**
             * @description Monto neto del profesional (amount - platformFee - tax, ajustado por reembolsos acumulados). Calculado en la respuesta (D-03) — no implica que exista un payout real todavía, ver I-02.
             * @example 88700
             */
            professionalNetAmount?: number;
            /** @example false */
            isRecurring: boolean;
            recurringInterval?: string;
            /** Format: date-time */
            nextPaymentDate?: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            lastChangedAt?: string;
        };
        PaymentMethodDetailResponseDTO: {
            /**
             * @description ID interno secuencial — solo para ordenamiento, nunca para consultar/rutear
             * @example 42
             */
            id: number;
            /** @example f47ac10b-58cc-4372-a567-0e02b2c3d479 */
            referenceId: string;
            /** @example 1 */
            userId: number;
            /**
             * @example CREDIT_CARD
             * @enum {string}
             */
            type: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @example STRIPE
             * @enum {string}
             */
            provider: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /** @example Visa terminada en 4242 */
            name: string;
            /** @example true */
            isDefault: boolean;
            /** @example true */
            isActive: boolean;
            /**
             * @example {
             *       "last4": "4242",
             *       "brand": "visa"
             *     }
             */
            details: Record<string, never>;
            /** @example pm_stripe_xyz */
            externalId?: string;
            metadata?: Record<string, never>;
            /** Format: date-time */
            lastUsedAt?: string;
            /** Format: date-time */
            expiresAt?: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
        };
        ReceivedPaymentResponseDTO: {
            referenceId: string;
            /** @description referenceId del servicio cobrado */
            serviceId: string;
            amount: number;
            platformFee: number;
            tax: number;
            totalAmount: number;
            professionalNetAmount: number;
            /** @example PYG */
            currencyCode: string;
            /** @enum {string} */
            status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            /** Format: date-time */
            paidAt?: string | null;
            tip?: components["schemas"]["TipResponseDTO"] | null;
            /** @description Monto reembolsado al cliente hasta ahora */
            refundedAmount: number;
            /** Format: date-time */
            createdAt: string;
        };
        ReceivedPaymentsListResponseDTO: {
            data: components["schemas"]["ReceivedPaymentResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        UpdatePaymentDto: {
            /**
             * @deprecated
             * @description OPCIONAL y deprecado: el monto lo calcula el SERVIDOR (precio acordado del servicio — finalAmount, oferta aceptada o precio fijo — menos el descuento de la promoción validada). Si se envía y no coincide con el calculado se responde 409 PAYMENT_AMOUNT_MISMATCH (details.expectedAmount). Nunca se usa como fuente del monto.
             * @example 100
             */
            amount?: number;
            /**
             * @description Código de la promoción ya aplicada con POST /promotions/apply sobre este servicio. El servidor descuenta lo que esa aplicación registró; si no hubo aplicación (o el precio cambió desde entonces) responde 409 PAYMENT_PROMOTION_NOT_APPLICABLE.
             * @example PROMO2025
             */
            promotionCode?: string;
            /**
             * @description Método de pago
             * @example CREDIT_CARD
             * @enum {string}
             */
            paymentMethod?: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @description Proveedor de pagos
             * @example STRIPE
             * @enum {string}
             */
            paymentProvider?: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /**
             * @description ID del método de pago guardado (opcional)
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            paymentMethodId?: string;
            /**
             * @description Descripción del pago
             * @example Pago por servicio de plomería - Reparación de caño
             */
            description?: string;
            /** @description Detalles del método de pago */
            paymentDetails?: components["schemas"]["PaymentDetailsDto"];
            /**
             * @description Si es un pago recurrente
             * @default false
             * @example false
             */
            isRecurring: boolean;
            /**
             * @description Intervalo de recurrencia (monthly, weekly, etc.)
             * @example monthly
             */
            recurringInterval?: string;
            /**
             * @description Código de moneda ISO 4217
             * @example USD
             */
            currencyCode?: string;
            /**
             * @description Metadatos adicionales
             * @example {
             *       "platform": "mobile",
             *       "appVersion": "1.2.0"
             *     }
             */
            metadata?: Record<string, never>;
        };
        CheckoutSessionResponseDTO: {
            /** @description Token de integridad de la sesión. Se envía como campo JWT del form al checkoutFormAction. Un solo uso: no cachear ni reutilizar, pedir otra sesión si hace falta. */
            integrityToken: string;
            /**
             * @description Id de sesión en la pasarela
             * @example 1641
             */
            sessionId: string;
            /** @example 2026-11-20T21:30:00.000Z */
            expirationDate: string;
            /**
             * @description URL del form (action) que apunta al iframe. Sale de configuración.
             * @example https://test-checkout.dinelco.com.py/d/api/checkout-session/validate
             */
            checkoutFormAction: string;
            /**
             * @description Origen del iframe: el frontend DEBE validar event.origin contra este valor en el postMessage.
             * @example https://test-checkout.dinelco.com.py
             */
            checkoutOrigin: string;
        };
        PaymentStatusResponseDTO: {
            /** @example f47ac10b-58cc-4372-a567-0e02b2c3d479 */
            referenceId: string;
            /**
             * @description PENDING hasta que la pasarela confirme; COMPLETED o FAILED son terminales para el polling
             * @enum {string}
             */
            status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            /** Format: date-time */
            paidAt?: string | null;
            failureReason?: string | null;
            /** @example dinelco */
            gatewayProvider?: string | null;
        };
        PaymentMethodDetailsDto: {
            /**
             * @description Últimos 4 dígitos de la tarjeta (exactamente 4 dígitos)
             * @example 4242
             */
            cardLast4?: string;
            /**
             * @description Marca de la tarjeta
             * @example visa
             */
            cardBrand?: string;
            /**
             * @description Mes de vencimiento
             * @example 12
             */
            cardExpMonth?: number;
            /**
             * @description Año de vencimiento (4 dígitos)
             * @example 2030
             */
            cardExpYear?: number;
            /** @description Titular de la tarjeta */
            cardholderName?: string;
            /** @description Nombre del banco */
            bankName?: string;
            /**
             * @description Tipo de cuenta
             * @example checking
             */
            accountType?: string;
            /**
             * @description Últimos 4 dígitos de la cuenta (exactamente 4 dígitos)
             * @example 5678
             */
            accountLast4?: string;
            /**
             * @description Tipo de wallet
             * @example paypal
             */
            walletType?: string;
            /** @description Email del wallet */
            walletEmail?: string;
            /**
             * @description Red crypto
             * @example ethereum
             */
            cryptoNetwork?: string;
        };
        CreatePaymentMethodRequestDTO: {
            /**
             * @description Nombre descriptivo del método de pago
             * @example Tarjeta Visa personal
             */
            name: string;
            /**
             * @description Tipo de método de pago
             * @enum {string}
             */
            type: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @description Proveedor de pagos
             * @enum {string}
             */
            provider: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /**
             * @description Establecer como método predeterminado
             * @example false
             */
            isDefault?: boolean;
            /**
             * @description Detalles NO sensibles del método: solo last4, marca y vencimiento. Un PAN completo o el CVV se rechazan con 400.
             * @example {
             *       "cardLast4": "1234",
             *       "cardBrand": "visa"
             *     }
             */
            details?: components["schemas"]["PaymentMethodDetailsDto"];
            /** @description ID externo del proveedor (token de Stripe, etc.) */
            externalId?: string;
        };
        UpdatePaymentMethodDto: {
            /**
             * @description Nombre descriptivo del método de pago
             * @example Tarjeta Visa personal
             */
            name?: string;
            /**
             * @description Tipo de método de pago
             * @enum {string}
             */
            type?: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /**
             * @description Proveedor de pagos
             * @enum {string}
             */
            provider?: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            /**
             * @description Establecer como método predeterminado
             * @example false
             */
            isDefault?: boolean;
            /**
             * @description Detalles NO sensibles del método: solo last4, marca y vencimiento. Un PAN completo o el CVV se rechazan con 400.
             * @example {
             *       "cardLast4": "1234",
             *       "cardBrand": "visa"
             *     }
             */
            details?: components["schemas"]["PaymentMethodDetailsDto"];
            /** @description ID externo del proveedor (token de Stripe, etc.) */
            externalId?: string;
        };
        ReconcileResponseDTO: {
            checked: number;
            completed: number;
            failed: number;
            unchanged: number;
            errors: number;
        };
        PendingManualRefundResponseDTO: {
            /**
             * @description referenceId (UUID) de la transacción de reembolso
             * @example a1b2c3d4-e5f6-7890-abcd-ef1234567890
             */
            transactionId: string;
            /**
             * @description referenceId (UUID) del pago reembolsado
             * @example b72c6323-ec6f-4fa6-a725-837725285111
             */
            paymentId: string;
            /**
             * @description Monto a devolver
             * @example 50000
             */
            amount: number;
            /**
             * @description Motivo por el que el reembolso no pasó por la pasarela
             * @example NOT_PROCESSED_BY_GATEWAY
             */
            reason?: string;
            /**
             * @description Motivo del reembolso declarado por quien lo pidió
             * @example CUSTOMER_REQUEST
             */
            refundReason?: string;
            /** Format: date-time */
            createdAt: string;
        };
        ConfirmManualRefundRequestDTO: {
            /**
             * @description Motivo/constancia de la confirmación (ej. comprobante de la transferencia). Obligatorio para auditoría.
             * @example Transferencia BNF 123456 enviada al cliente
             */
            note: string;
        };
        PaymentSummaryResponseDTO: {
            /** @example 120 */
            totalPayments: number;
            /** @example 98 */
            successfulPayments: number;
            /** @example 10 */
            failedPayments: number;
            /** @example 12 */
            pendingPayments: number;
            /** @example 15600000 */
            totalAmount: number;
            /**
             * @description Tasa de éxito en porcentaje
             * @example 81.67
             */
            successRate: number;
            /**
             * @description Monto promedio por pago
             * @example 130000
             */
            averageAmount: number;
        };
        PaymentTrendItemResponseDTO: {
            /** @example 2024-01-15 */
            date: string;
            /** @example 12 */
            count: number;
            /** @example 1560000 */
            amount: number;
        };
        PaymentTrendsResponseDTO: {
            trends: components["schemas"]["PaymentTrendItemResponseDTO"][];
            /**
             * @description Días consultados
             * @example 30
             */
            days: number;
        };
        RefundPaymentDto: {
            /**
             * @description Monto a reembolsar (debe ser menor o igual al monto original)
             * @example 100
             */
            amount: number;
            /**
             * @description Motivo del reembolso
             * @example customer_request
             * @enum {string}
             */
            reason: "customer_request" | "duplicate_payment" | "fraud" | "service_not_provided" | "poor_service_quality" | "technical_issue" | "other";
            /**
             * @description Descripción detallada del motivo del reembolso
             * @example El cliente solicitó el reembolso debido a que el servicio no cumplió con las expectativas acordadas
             */
            description?: string;
            /**
             * @description Metadatos adicionales del reembolso
             * @example {
             *       "adminApproved": true,
             *       "customerServiceNotes": "Cliente insatisfecho"
             *     }
             */
            metadata?: Record<string, never>;
        };
        AdminPaymentPayerResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
            email: string;
        };
        AdminPaymentProfessionalResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
        };
        AdminPaymentRefundResponseDTO: {
            /** @description referenceId de la transacción (`refundId` al confirmar) */
            transactionId: string;
            amount: number;
            /** @enum {string} */
            status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED" | "REVERSED";
            /** @enum {string|null} */
            method?: "GATEWAY" | "MANUAL" | null;
            /** @description Por qué quedó manual */
            manualReason?: string | null;
            refundReason?: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            processedAt?: string | null;
            failureReason?: string | null;
            confirmedBy?: string | null;
            confirmedAt?: string | null;
            confirmationNote?: string | null;
        };
        AdminPaymentDetailResponseDTO: {
            referenceId: string;
            serviceReferenceId: string;
            payer: components["schemas"]["AdminPaymentPayerResponseDTO"];
            professional?: components["schemas"]["AdminPaymentProfessionalResponseDTO"] | null;
            /** @enum {string} */
            status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            amount: number;
            fee: number;
            platformFee: number;
            tax: number;
            totalAmount: number;
            currencyCode: string;
            refundedAmount: number;
            /** @description Saldo que todavía admite reembolso (0 si el estado no lo permite) */
            refundableAmount: number;
            /** @enum {string} */
            paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "PREPAID_CARD" | "QR" | "LINK" | "TRANSFER" | "WALLET" | "MOBILE_WALLET" | "CRYPTO";
            /** @enum {string} */
            paymentProvider: "STRIPE" | "BANCARD" | "INFONET" | "PAYPAL" | "MERCADO_PAGO" | "RAPIPAGO" | "PAGOFACIL" | "CASH" | "DINELCO" | "BEPSA";
            gatewayProvider?: string | null;
            transactionId: string;
            description?: string | null;
            failureReason?: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            paidAt?: string | null;
            /** Format: date-time */
            processedAt?: string | null;
            /** Format: date-time */
            failedAt?: string | null;
            refunds: components["schemas"]["AdminPaymentRefundResponseDTO"][];
        };
        TaxConfigResponseDTO: {
            /**
             * @description Placeholder técnico hasta contar con asesoría fiscal real por país — false por default (ver openspec/decisions.md, backlog post-Fase 0004 punto 5).
             * @example false
             */
            isEnabled: boolean;
            /**
             * @description Nombre descriptivo del impuesto (ej. "IVA Paraguay").
             * @example Sin configurar
             */
            name: string;
            /**
             * @description Tasa en PUNTOS PORCENTUALES (10 = 10 %, 0.5 = 0,5 %), misma convención que la comisión de plataforma y los fees del proveedor (DEF-BE-051). No es una fracción.
             * @example 10
             */
            rate: number;
        };
        PromotionDetailResponseDTO: {
            /** @example a63b5212-db5e-4ef5-9614-726614174000 */
            id: string;
            /** @example PROMO2025 */
            code: string;
            /** @example Descuento de verano */
            name: string;
            /** @example 20% de descuento en todos los servicios */
            description?: string;
            /**
             * @example PERCENTAGE
             * @enum {string}
             */
            type: "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SERVICE";
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "INACTIVE" | "EXPIRED" | "DEPLETED";
            /**
             * @description Porcentaje de descuento (tipo PERCENTAGE)
             * @example 20
             */
            discountPercentage?: number;
            /**
             * @description Monto fijo de descuento (tipo FIXED_AMOUNT)
             * @example 50000
             */
            discountAmount?: number;
            /** @example 30000 */
            minimumAmount?: number;
            /** @example 100000 */
            maximumDiscount?: number;
            /**
             * @description -1 = ilimitado
             * @example 100
             */
            maxUsage: number;
            /** @example 1 */
            maxUsagePerUser: number;
            /** @example 42 */
            currentUsage: number;
            /**
             * Format: date-time
             * @example 2025-01-01T00:00:00.000Z
             */
            validFrom: string;
            /**
             * Format: date-time
             * @example 2025-12-31T23:59:59.000Z
             */
            validUntil: string;
            /**
             * @example [
             *       "cliente",
             *       "profesional"
             *     ]
             */
            allowedUserTypes: string[];
            /**
             * @example [
             *       1,
             *       2,
             *       3
             *     ]
             */
            specificUserIds: number[];
            /**
             * @description Slugs de categoría a los que aplica; vacío = todas (DEF-BE-049)
             * @example [
             *       "plomeria"
             *     ]
             */
            applicableCategories: string[];
            /**
             * @description referenceId de servicios a los que aplica; vacío = todos
             * @example []
             */
            applicableServices: string[];
            /**
             * @description Solo primera compra del usuario
             * @example false
             */
            isFirstTimeOnly: boolean;
            /**
             * @description Derivado de allowedUserTypes
             * @example false
             */
            isClientOnly: boolean;
            /**
             * @description Derivado de allowedUserTypes
             * @example false
             */
            isProfessionalOnly: boolean;
            /** @example 5 */
            createdById?: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            lastChangedAt?: string;
        };
        ValidatePromotionRequestDTO: {
            /**
             * @description Código de la promoción
             * @example PROMO2025
             */
            code: string;
            /**
             * @description Monto del servicio a aplicar la promoción
             * @example 150
             */
            serviceAmount: number;
            /**
             * @description referenceId del servicio al que se aplicaría. Obligatorio si la promoción restringe categorías o servicios (DEF-BE-049).
             * @example a63b5212-db5e-4ef5-9614-726614174000
             */
            serviceId?: string;
        };
        PromotionValidateResponseDTO: {
            /**
             * @description Indica si la promoción es válida y aplicable
             * @example true
             */
            isValid: boolean;
            /**
             * @description Monto de descuento calculado
             * @example 30000
             */
            discountAmount: number;
            /** @description Detalle de la promoción (solo si isValid=true) */
            promotion?: components["schemas"]["PromotionDetailResponseDTO"];
            /** @example La promoción no está activa o ha expirado */
            message?: string;
        };
        ApplyPromotionRequestDTO: {
            /**
             * @description Código de la promoción a aplicar
             * @example PROMO2025
             */
            promotionCode: string;
            /**
             * @description ID del servicio al que se aplica la promoción
             * @example a63b5212-db5e-4ef5-9614-726614174000
             */
            serviceId?: string;
            /**
             * @description Monto del servicio sobre el que se calcula el descuento
             * @example 150000
             */
            serviceAmount: number;
        };
        PromotionApplyResponseDTO: {
            /**
             * @description Indica si la promoción fue aplicada correctamente
             * @example true
             */
            success: boolean;
            /**
             * @description Monto de descuento aplicado
             * @example 30000
             */
            discountAmount: number;
            /**
             * @description Monto final después del descuento
             * @example 120000
             */
            finalAmount: number;
            /** @description Detalle de la promoción aplicada */
            promotion?: components["schemas"]["PromotionDetailResponseDTO"];
            /** @example Promoción aplicada. Descuento: 30000 */
            message?: string;
        };
        CreatePromotionRequestDTO: {
            /**
             * @description Código único de la promoción
             * @example PROMO2025
             */
            code: string;
            /**
             * @description Nombre descriptivo de la promoción
             * @example Descuento de verano
             */
            name: string;
            /**
             * @description Descripción detallada
             * @example 20% de descuento en todos los servicios
             */
            description?: string;
            /**
             * @description Tipo de descuento
             * @example PERCENTAGE
             * @enum {string}
             */
            type: "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SERVICE";
            /**
             * @description Valor del descuento (porcentaje o monto fijo)
             * @example 20
             */
            discountValue: number;
            /**
             * @description Monto mínimo del servicio para aplicar la promoción
             * @example 50000
             */
            minimumAmount?: number;
            /**
             * @description Descuento máximo permitido (para tipo PERCENTAGE)
             * @example 100000
             */
            maximumDiscount?: number;
            /**
             * @description Cantidad máxima de usos totales (-1 = ilimitado)
             * @example 100
             */
            maxUsage?: number;
            /**
             * @description Cantidad máxima de usos por usuario
             * @example 1
             */
            maxUsagePerUser?: number;
            /**
             * @description Fecha de inicio de vigencia (ISO 8601)
             * @example 2025-01-01T00:00:00Z
             */
            validFrom: string;
            /**
             * @description Fecha de fin de vigencia (ISO 8601)
             * @example 2025-12-31T23:59:59Z
             */
            validUntil: string;
            /**
             * @description Categorías de servicio aplicables
             * @example [
             *       "plomeria",
             *       "electricidad"
             *     ]
             */
            applicableCategories?: string[];
            /**
             * @description IDs de servicios específicos aplicables
             * @example [
             *       "uuid-1",
             *       "uuid-2"
             *     ]
             */
            applicableServices?: string[];
            /**
             * @description Solo para el primer uso del usuario
             * @example false
             */
            isFirstTimeOnly?: boolean;
            /**
             * @description Solo para profesionales
             * @example false
             */
            isProfessionalOnly?: boolean;
            /**
             * @description Solo para clientes
             * @example true
             */
            isClientOnly?: boolean;
        };
        PromotionStatsResponseDTO: {
            /**
             * @description Total de promociones registradas
             * @example 25
             */
            totalPromotions: number;
            /**
             * @description Promociones actualmente activas y vigentes
             * @example 8
             */
            activePromotions: number;
            /**
             * @description Total de usos de promociones
             * @example 342
             */
            totalUsage: number;
            /**
             * @description Suma total de descuentos otorgados
             * @example 5750000
             */
            totalDiscount: number;
        };
        RatingCriteriaRequestDTO: {
            /**
             * @description Calificación de puntualidad (1-5)
             * @example 5
             */
            punctuality?: number;
            /**
             * @description Calificación de calidad del trabajo (1-5)
             * @example 5
             */
            quality?: number;
            /**
             * @description Calificación de comunicación (1-5)
             * @example 4
             */
            communication?: number;
            /**
             * @description Calificación de limpieza (1-5)
             * @example 5
             */
            cleanliness?: number;
            /**
             * @description Calificación de relación calidad-precio (1-5)
             * @example 4
             */
            value?: number;
        };
        CreateRatingRequestDTO: {
            /**
             * @description ID del profesional calificado
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            professionalId: string;
            /**
             * @description ID de la solicitud de servicio
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            serviceRequestId: string;
            /**
             * @description Tipo de calificación
             * @example CLIENT_TO_PROFESSIONAL
             * @enum {string}
             */
            type: "CLIENT_TO_PROFESSIONAL" | "PROFESSIONAL_TO_CLIENT";
            /**
             * @description Calificación general (1-5 estrellas)
             * @example 5
             */
            rating: number;
            /**
             * @description Comentario sobre el servicio
             * @example Excelente trabajo, muy profesional y puntual
             */
            comment?: string;
            /** @description Calificaciones por criterios específicos */
            criteria?: components["schemas"]["RatingCriteriaRequestDTO"];
            /**
             * @description Si la calificación es anónima
             * @default false
             * @example false
             */
            isAnonymous: boolean;
            /**
             * @description Metadatos adicionales
             * @example {
             *       "platform": "mobile",
             *       "appVersion": "1.2.0"
             *     }
             */
            metadata?: Record<string, never>;
        };
        RatingDetailResponseDTO: {
            /**
             * @description ID interno secuencial — solo para ordenamiento, nunca para consultar/rutear
             * @example 42
             */
            id: number;
            /**
             * @description ID único (UUID público) de la calificación
             * @example a63b5212-db5e-4ef5-9614-726614174000
             */
            referenceId: string;
            /**
             * @description ID del usuario involucrado (autor si type=CLIENT_TO_PROFESSIONAL, calificado si type=PROFESSIONAL_TO_CLIENT). null cuando isAnonymous=true y quien consulta no es el autor ni tiene permiso de auditoría — nunca null para admin/staff.
             * @example 1
             */
            userId: number | null;
            /**
             * @description Nombre completo del usuario de `userId` ("Nombre Apellido"). Mismo criterio de anonimato que `userId`: null cuando `userId` es null (nunca se filtra la identidad por esta vía aunque el id esté oculto). Tarea 9, platform-hardening-2026-09 — reemplaza el id crudo que las tablas admin de Web mostraban ("Anónimo" era un parche de UI).
             * @example Juan Pérez
             */
            userName: string | null;
            /**
             * @description ID del profesional involucrado (calificado si type=CLIENT_TO_PROFESSIONAL, autor si type=PROFESSIONAL_TO_CLIENT). null cuando isAnonymous=true y quien consulta no es el autor ni tiene permiso de auditoría — nunca null para admin/staff.
             * @example 1
             */
            professionalId: number | null;
            /**
             * @description Nombre completo del profesional de `professionalId` ("Nombre Apellido"). Mismo criterio de anonimato que `professionalId`. Tarea 9, platform-hardening-2026-09.
             * @example Ana Gómez
             */
            professionalName: string | null;
            /**
             * @description ID de la solicitud de servicio asociada
             * @example b72c6323-ec6f-5fg6-a725-837725285111
             */
            serviceId: string | null;
            /**
             * @description Tipo de calificación
             * @example CLIENT_TO_PROFESSIONAL
             * @enum {string}
             */
            type: "CLIENT_TO_PROFESSIONAL" | "PROFESSIONAL_TO_CLIENT";
            /**
             * @description Calificación general (1-5)
             * @example 4.5
             */
            rating: number;
            /**
             * @description Comentario de la calificación
             * @example Excelente trabajo
             */
            review: string | null;
            /** @description Criterios de calificación */
            criteria: Record<string, never> | null;
            /**
             * @description Si la calificación es anónima
             * @example false
             */
            isAnonymous: boolean;
            /**
             * @description Si la calificación fue reportada
             * @example false
             */
            isReported: boolean;
            /** @description Motivo del reporte */
            reportReason: string | null;
            /**
             * @description Si la calificación está activa
             * @example true
             */
            isActive: boolean;
            /**
             * Format: date-time
             * @description Fecha de creación
             */
            createdAt: string;
            /** @description Creado por (userId) */
            createdBy: string | null;
        };
        CreateProfessionalToClientRatingRequestDTO: {
            /**
             * @description referenceId (UUID) del cliente calificado
             * @example a1b2c3d4-e5f6-7890-abcd-ef1234567890
             */
            clientId: string;
            /**
             * @description ID de la solicitud de servicio
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            serviceRequestId: string;
            /**
             * @description Calificación general (1-5 estrellas)
             * @example 5
             */
            rating: number;
            /**
             * @description Comentario sobre el cliente
             * @example Cliente puntual y claro con los requerimientos
             */
            comment?: string;
            /** @description Calificaciones por criterios específicos */
            criteria?: components["schemas"]["RatingCriteriaRequestDTO"];
            /**
             * @description Si la calificación es anónima
             * @default false
             * @example false
             */
            isAnonymous: boolean;
        };
        TopRatedProfessionalResponseDTO: {
            /**
             * @description ID del profesional
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            professionalId: string;
            /**
             * @description Calificación promedio del profesional
             * @example 4.8
             */
            averageRating: number;
            /**
             * @description Número total de calificaciones del profesional
             * @example 45
             */
            totalRatings: number;
        };
        UserRatingStatsResponseDTO: {
            /**
             * @description Número de calificaciones dadas por el usuario
             * @example 15
             */
            givenRatings: number;
            /**
             * @description Número de calificaciones recibidas por el usuario
             * @example 8
             */
            receivedRatings: number;
            /**
             * @description Calificación promedio de las calificaciones dadas
             * @example 4.2
             */
            averageGivenRating: number;
            /**
             * @description Calificación promedio de las calificaciones recibidas
             * @example 4.5
             */
            averageReceivedRating: number;
        };
        RatingDistributionResponseDTO: {
            /**
             * @description Número de calificaciones de 1 estrella
             * @example 2
             */
            1: number;
            /**
             * @description Número de calificaciones de 2 estrellas
             * @example 5
             */
            2: number;
            /**
             * @description Número de calificaciones de 3 estrellas
             * @example 12
             */
            3: number;
            /**
             * @description Número de calificaciones de 4 estrellas
             * @example 25
             */
            4: number;
            /**
             * @description Número de calificaciones de 5 estrellas
             * @example 56
             */
            5: number;
        };
        AverageCriteriaResponseDTO: {
            /**
             * @description Calificación promedio de puntualidad
             * @example 4.2
             */
            punctuality?: number;
            /**
             * @description Calificación promedio de calidad
             * @example 4.5
             */
            quality?: number;
            /**
             * @description Calificación promedio de comunicación
             * @example 4
             */
            communication?: number;
            /**
             * @description Calificación promedio de limpieza
             * @example 4.3
             */
            cleanliness?: number;
            /**
             * @description Calificación promedio de relación calidad-precio
             * @example 4.1
             */
            value?: number;
        };
        ProfessionalRatingStatsResponseDTO: {
            /**
             * @description Calificación promedio general
             * @example 4.3
             */
            averageRating: number;
            /**
             * @description Número total de calificaciones
             * @example 100
             */
            totalRatings: number;
            /** @description Distribución de calificaciones por estrellas */
            ratingDistribution: components["schemas"]["RatingDistributionResponseDTO"];
            /** @description Calificaciones promedio por criterios específicos */
            averageCriteria: components["schemas"]["AverageCriteriaResponseDTO"];
        };
        UpdateRatingRequestDTO: {
            /**
             * @description Calificación general (1-5 estrellas)
             * @example 5
             */
            rating?: number;
            /**
             * @description Comentario sobre el servicio
             * @example Excelente trabajo, muy profesional y puntual
             */
            comment?: string;
            /** @description Calificaciones por criterios específicos */
            criteria?: components["schemas"]["RatingCriteriaRequestDTO"];
            /**
             * @description Si la calificación es anónima
             * @default false
             * @example false
             */
            isAnonymous: boolean;
            /**
             * @description Metadatos adicionales
             * @example {
             *       "platform": "mobile",
             *       "appVersion": "1.2.0"
             *     }
             */
            metadata?: Record<string, never>;
        };
        ReportRatingRequestDTO: {
            /**
             * @description Motivo del reporte de la calificación
             * @example Esta calificación contiene lenguaje inapropiado y no refleja la realidad del servicio
             */
            reason: string;
        };
        CategoryDetailResponseDTO: {
            /**
             * @description ID de la categoría
             * @example 1
             */
            id: number;
            /**
             * @description referenceId (UUID) público de la categoría
             * @example a1b2c3d4-e5f6-7890-abcd-ef1234567890
             */
            referenceId: string;
            /**
             * @description Nombre único de la categoría
             * @example Plomería
             */
            name: string;
            /**
             * @description Slug url-ready único
             * @example plomeria
             */
            slug: string;
            /**
             * @description Descripción detallada
             * @example Servicios de reparación e instalaciones sanitarias
             */
            description?: string | null;
            /**
             * @description Nombre del icono o clase para renderizado
             * @example wrench-outline
             */
            icon?: string | null;
            /**
             * @description Color identificador en formato hexadecimal
             * @example #2ecc71
             */
            color?: string | null;
            /**
             * @description Posición de ordenamiento
             * @example 0
             */
            sortOrder: number;
            /**
             * @description Estado de la categoría
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "INACTIVE" | "PENDING";
            /**
             * @description Indica si es visible públicamente
             * @example true
             */
            isVisible: boolean;
            /**
             * @description Determina si exige acreditación de títulos/certificados
             * @example false
             */
            requiresVerification: boolean;
            /**
             * @description Cuántas opciones de presupuesto puede armar un profesional por propuesta en esta categoría
             * @example 3
             */
            maxBudgetOptionsPerRequest: number;
            /**
             * @description Metadata dinámica JSONb
             * @example {
             *       "taxRate": 10,
             *       "minFee": 50000
             *     }
             */
            metadata?: Record<string, never> | null;
            /**
             * @description ID de la categoría padre (null si es raíz)
             * @example null
             */
            parentCategoryId?: number | null;
            /**
             * Format: date-time
             * @description Fecha de creación
             */
            createdAt: string;
            /**
             * Format: date-time
             * @description Fecha de última modificación
             */
            lastChangedAt?: string | null;
        };
        CategoryStatsResponseDTO: {
            /**
             * @description Número de profesionales asociados a la categoría
             * @example 42
             */
            professionalCount: number;
            /**
             * @description Número de servicios vinculados a la categoría
             * @example 15
             */
            serviceCount: number;
            /**
             * @description Calificación promedio de los profesionales de la categoría
             * @example 4.75
             */
            averageRating: number;
            /**
             * @description Total de servicios (alias de serviceCount)
             * @example 15
             */
            totalServices: number;
        };
        CreateCategoryDto: {
            /**
             * @description Nombre de la categoría
             * @example Plomería
             */
            name: string;
            /**
             * @description Slug de la categoría, autogenerado si se omite
             * @example plomeria
             */
            slug?: string;
            /**
             * @description Descripción detallada
             * @example Servicios de reparación e instalaciones sanitarias
             */
            description?: string;
            /**
             * @description Nombre del icono o clase para renderizado
             * @example wrench-outline
             */
            icon?: string;
            /**
             * @description Color identificador en formato hexadecimal
             * @example #2ecc71
             */
            color?: string;
            /**
             * @description Posición de ordenamiento en las consultas
             * @default 0
             * @example 5
             */
            sortOrder: number;
            /**
             * @description Estado inicial en el sistema
             * @default ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "INACTIVE" | "PENDING";
            /**
             * @description Indica si es visible en los buscadores de cara al cliente
             * @default true
             */
            isVisible: boolean;
            /**
             * @description Determina si exige acreditación de títulos/certificados
             * @default false
             */
            requiresVerification: boolean;
            /**
             * @description UUID de la categoría padre si actúa como subcategoría
             * @example 1
             */
            parentCategoryId?: number;
            /**
             * @description Estructura libre JSONb para configurar parámetros dinámicos de frontera
             * @example {
             *       "taxRate": 10,
             *       "minFee": 50000
             *     }
             */
            metadata?: Record<string, never>;
            /**
             * @description Cuántas opciones de presupuesto puede armar un profesional por propuesta en esta categoría
             * @default 3
             * @example 3
             */
            maxBudgetOptionsPerRequest: number;
        };
        UpdateCategoryDto: {
            /**
             * @description Nombre de la categoría
             * @example Plomería
             */
            name?: string;
            /**
             * @description Slug de la categoría, autogenerado si se omite
             * @example plomeria
             */
            slug?: string;
            /**
             * @description Descripción detallada
             * @example Servicios de reparación e instalaciones sanitarias
             */
            description?: string;
            /**
             * @description Nombre del icono o clase para renderizado
             * @example wrench-outline
             */
            icon?: string;
            /**
             * @description Color identificador en formato hexadecimal
             * @example #2ecc71
             */
            color?: string;
            /**
             * @description Posición de ordenamiento en las consultas
             * @default 0
             * @example 5
             */
            sortOrder: number;
            /**
             * @description Estado inicial en el sistema
             * @default ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "INACTIVE" | "PENDING";
            /**
             * @description Indica si es visible en los buscadores de cara al cliente
             * @default true
             */
            isVisible: boolean;
            /**
             * @description Determina si exige acreditación de títulos/certificados
             * @default false
             */
            requiresVerification: boolean;
            /**
             * @description UUID de la categoría padre si actúa como subcategoría
             * @example 1
             */
            parentCategoryId?: number;
            /**
             * @description Estructura libre JSONb para configurar parámetros dinámicos de frontera
             * @example {
             *       "taxRate": 10,
             *       "minFee": 50000
             *     }
             */
            metadata?: Record<string, never>;
            /**
             * @description Cuántas opciones de presupuesto puede armar un profesional por propuesta en esta categoría
             * @default 3
             * @example 3
             */
            maxBudgetOptionsPerRequest: number;
        };
        UserStatsDTO: {
            /** @example 1500 */
            total: number;
            /** @example 120 */
            new: number;
            /** @example 450 */
            active: number;
            /**
             * @description Tasa de crecimiento porcentual
             * @example 12.5
             */
            growth: number;
        };
        ProfessionalStatsDTO: {
            /** @example 350 */
            total: number;
            /** @example 25 */
            new: number;
            /** @example 310 */
            verified: number;
            /** @example 5.4 */
            growth: number;
        };
        ServiceStatsDetailsDTO: {
            /** @example 850 */
            total: number;
            /** @example 45 */
            active: number;
            /** @example 750 */
            completed: number;
            /** @example 55 */
            pending: number;
            /** @example 8.2 */
            growth: number;
        };
        RevenueStatsDTO: {
            /** @example 25000000 */
            total: number;
            /**
             * @description Facturación del periodo actual
             * @example 4500000
             */
            period: number;
            /**
             * @description Ticket promedio
             * @example 150000
             */
            average: number;
            /** @example 15.3 */
            growth: number;
        };
        RatingStatsDTO: {
            /** @example 4.7 */
            average: number;
            /** @example 980 */
            total: number;
            /** @example 120 */
            period: number;
            /**
             * @description Mapeo de estrellas distribuidas
             * @example {
             *       "5 estrellas": 80,
             *       "4 estrellas": 15
             *     }
             */
            distribution: Record<string, never>;
        };
        PeriodDTO: {
            /**
             * Format: date-time
             * @example 2026-05-01T00:00:00.000Z
             */
            startDate: string;
            /**
             * Format: date-time
             * @example 2026-05-31T23:59:59.999Z
             */
            endDate: string;
        };
        DashboardStatsResponseDTO: {
            success: boolean;
            users: components["schemas"]["UserStatsDTO"];
            professionals: components["schemas"]["ProfessionalStatsDTO"];
            services: components["schemas"]["ServiceStatsDetailsDTO"];
            revenue: components["schemas"]["RevenueStatsDTO"];
            ratings: components["schemas"]["RatingStatsDTO"];
            period: components["schemas"]["PeriodDTO"];
        };
        CategoryPerformanceItemDTO: {
            /** @example Plomería */
            category: string;
            /** @example 140 */
            serviceCount: number;
            /** @example 18500000 */
            revenue: number;
            /** @example 4.8 */
            averageRating: number;
        };
        CategoryPerformanceResponseDTO: {
            success: boolean;
            data: components["schemas"]["CategoryPerformanceItemDTO"][];
        };
        CountryResponseDTO: {
            /**
             * @description ID del país
             * @example 1
             */
            id: number;
            /**
             * @description Nombre común
             * @example Paraguay
             */
            commonName: string;
            /**
             * @description Nombre oficial
             * @example República del Paraguay
             */
            officialName: string;
            /**
             * @description Código ISO 3166-1 alfa-2
             * @example PY
             */
            iso2: string;
            /**
             * @description Código ISO 3166-1 alfa-3
             * @example PRY
             */
            iso3: string;
            /**
             * @description Código numérico ISO 3166-1
             * @example 600
             */
            numericCode: string;
            /**
             * @description Prefijo telefónico
             * @example +595
             */
            phonePrefixCode: string;
            /**
             * @description Observaciones
             * @example null
             */
            observations?: string | null;
            /**
             * @description Indica si el país está activo
             * @example true
             */
            isActive: boolean;
        };
        GetCountriesListResponseDTO: {
            /** @description Lista de países */
            data: components["schemas"]["CountryResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        CurrencyResponseDTO: {
            /**
             * @description Código alfabético ISO 4217
             * @example PYG
             */
            alphaCode: string;
            /**
             * @description Código numérico ISO 4217
             * @example 600
             */
            numberCode: string;
            /**
             * @description Cantidad de decimales (0 para el Guaraní)
             * @example 0
             */
            decimalQuantity: number;
            /**
             * @description Nombre de la moneda
             * @example Guaraní paraguayo
             */
            name: string;
            /**
             * @description Símbolo de la moneda
             * @example ₲
             */
            symbol?: string | null;
            /**
             * @description ID del país emisor
             * @example 1
             */
            countryId: number;
            /**
             * @description Indica si la moneda está activa
             * @example true
             */
            isActive: boolean;
        };
        LanguageResponseDTO: {
            /**
             * @description ID del idioma
             * @example 1
             */
            id: number;
            /**
             * @description Código ISO 639-1 (con región opcional, ej. es-PY)
             * @example es
             */
            code: string;
            /**
             * @description Nombre del idioma en su propio idioma
             * @example Español
             */
            name: string;
            /**
             * @description Indica si el idioma está activo
             * @example true
             */
            isActive: boolean;
        };
        LegalDocumentVersionResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            documentType: "TERMS_OF_SERVICE" | "PRIVACY_POLICY" | "DATA_PROCESSING_CONSENT" | "IMAGE_USAGE_CONSENT" | "SERVICE_CONTRACT_TERMS" | "USER_CONTENT_LIABILITY_DISCLAIMER";
            /** @description País — null si es internacional/paraguas */
            countryId?: number;
            version: string;
            contentUrl: string;
            /** Format: date-time */
            publishedAt: string;
            isActive: boolean;
        };
        UserConsentResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** Format: date-time */
            acceptedAt: string;
            legalDocumentVersion: components["schemas"]["LegalDocumentVersionResponseDTO"];
        };
        ContentConsentGrantResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            contentType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            contentReferenceId: string;
            /** @enum {string} */
            usageScope: "APP_INTERNAL_ONLY" | "PUBLIC_PROFILE_DISPLAY" | "MARKETING";
            /** Format: date-time */
            grantedAt: string;
            /** Format: date-time */
            revokedAt?: string;
        };
        DataConsentsHistoryResponseDTO: {
            consents: components["schemas"]["UserConsentResponseDTO"][];
            contentGrants: components["schemas"]["ContentConsentGrantResponseDTO"][];
        };
        CreateLegalDocumentVersionRequestDTO: {
            /**
             * @description Tipo de documento legal
             * @example TERMS_OF_SERVICE
             * @enum {string}
             */
            documentType: "TERMS_OF_SERVICE" | "PRIVACY_POLICY" | "DATA_PROCESSING_CONSENT" | "IMAGE_USAGE_CONSENT" | "SERVICE_CONTRACT_TERMS" | "USER_CONTENT_LIABILITY_DISCLAIMER";
            /**
             * @description País al que aplica esta versión — omitir para una versión internacional/paraguas
             * @example 1
             */
            countryId?: number;
            /**
             * @description Etiqueta de versión
             * @example 1.0.0
             */
            version: string;
            /**
             * @description URL del texto legal real (fuera de alcance de esta feature)
             * @example https://tekoapp.com.py/legal/tos-1.0.0
             */
            contentUrl: string;
            /**
             * @description Fecha de publicación
             * @example 2026-08-25T00:00:00.000Z
             */
            publishedAt: string;
            /**
             * @description Si la versión está activa (default true)
             * @default true
             */
            isActive: boolean;
        };
        UpdateLegalDocumentVersionRequestDTO: {
            /**
             * @description Etiqueta de versión
             * @example 1.0.1
             */
            version?: string;
            /**
             * @description URL del texto legal real
             * @example https://tekoapp.com.py/legal/tos-1.0.1
             */
            contentUrl?: string;
            /** @description Fecha de publicación */
            publishedAt?: string;
            /** @description Si la versión está activa */
            isActive?: boolean;
        };
        RetentionPolicyResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @description País — null si es política internacional */
            countryId?: number;
            /** @enum {string} */
            contentType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            retentionDays?: number;
            allowsUserDeletion: boolean;
            requiresLegalHold: boolean;
        };
        UpsertRetentionPolicyRequestDTO: {
            /** @description País — omitir para política internacional */
            countryId?: number;
            /** @enum {string} */
            contentType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            /** @description Días de retención — omitir/null para retención indefinida */
            retentionDays?: number;
            /** @default true */
            allowsUserDeletion: boolean;
            /** @default false */
            requiresLegalHold: boolean;
        };
        LegalConsentUserSummaryResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
        };
        UserConsentAuditResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** Format: date-time */
            acceptedAt: string;
            legalDocumentVersion: components["schemas"]["LegalDocumentVersionResponseDTO"];
            user: components["schemas"]["LegalConsentUserSummaryResponseDTO"];
            ipAddress?: string;
            userAgent?: string;
            acceptanceHash: string;
        };
        LegalConsentsAuditListResponseDTO: {
            data: components["schemas"]["UserConsentAuditResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ContentConsentGrantAuditResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            contentType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            contentReferenceId: string;
            /** @enum {string} */
            usageScope: "APP_INTERNAL_ONLY" | "PUBLIC_PROFILE_DISPLAY" | "MARKETING";
            /** Format: date-time */
            grantedAt: string;
            /** Format: date-time */
            revokedAt?: string;
            uploader: components["schemas"]["LegalConsentUserSummaryResponseDTO"];
        };
        ContentConsentGrantsAuditListResponseDTO: {
            data: components["schemas"]["ContentConsentGrantAuditResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        PublicLegalDocumentResponseDTO: {
            /** @enum {string} */
            documentType: "TERMS_OF_SERVICE" | "PRIVACY_POLICY" | "DATA_PROCESSING_CONSENT" | "IMAGE_USAGE_CONSENT" | "SERVICE_CONTRACT_TERMS" | "USER_CONTENT_LIABILITY_DISCLAIMER";
            version: string;
            contentUrl: string;
            /** Format: date-time */
            publishedAt: string;
        };
        DeclareAiDisclosureRequestDTO: {
            /** @enum {string} */
            entityType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            /**
             * @description referenceId (UUID) del contenido propio que se declara asistido por IA
             * @example a3f1c2e4-1234-4a5b-8c9d-abcdef123456
             */
            entityReferenceId: string;
            /** @description Nota opcional sobre el uso de IA */
            note?: string;
        };
        AiDisclosureResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            entityType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
            /** @description referenceId (UUID) del contenido referenciado */
            entityReferenceId: string;
            /** @enum {string} */
            source: "PLATFORM_AI" | "USER_DECLARED_AI";
            aiProvider?: string;
            declaredByUserId?: number;
            note?: string;
            /** Format: date-time */
            createdAt: string;
        };
        AiDisclosuresAdminListResponseDTO: {
            data: components["schemas"]["AiDisclosureResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        CreateServiceProgressEntryRequestDTO: {
            /** @description Nota sobre el avance */
            note?: string;
            /** @description Keys de S3 de las fotos, ya subidas vía POST /uploads/image — mismo patrón que Services.images. El máximo real por entrada lo valida el service contra APP_CONFIG.progressLog.maxImagesPerEntry (configurable, no hardcodeado acá). */
            images?: string[];
        };
        ServiceProgressEntryResponseDTO: {
            /** @description referenceId (UUID) público de la entrada */
            referenceId: string;
            note?: string;
            images: string[];
            /** @description Orden de la entrada dentro del servicio */
            entryOrder: number;
            /** Format: date-time */
            createdAt: string;
            /** @description true si ya venció la ventana de corrección (no se puede eliminar) — calculado contra la hora del servidor al momento de la respuesta, no persistido. */
            editWindowExpired: boolean;
        };
        ServiceProgressListResponseDTO: {
            data: components["schemas"]["ServiceProgressEntryResponseDTO"][];
        };
        ProfessionalDocumentTypeResponseDTO: {
            referenceId: string;
            code: string;
            name: string;
            description?: string;
            /** @enum {string} */
            category: "BACKGROUND_CHECK" | "QUALIFICATION" | "PORTFOLIO";
            countryId?: number;
            professionalCategoryId?: number;
            isRequired: boolean;
            /** @description null = no vence */
            validityDays?: number;
            requiresStaffReview: boolean;
            isVisibleToClient: boolean;
            sortOrder: number;
            isActive: boolean;
        };
        ProfessionalDocumentTypesListResponseDTO: {
            data: components["schemas"]["ProfessionalDocumentTypeResponseDTO"][];
        };
        CreateProfessionalDocumentTypeRequestDTO: {
            /** @example BG_CHECK_CRIMINAL_PY */
            code: string;
            name: string;
            description?: string;
            /** @enum {string} */
            category: "BACKGROUND_CHECK" | "QUALIFICATION" | "PORTFOLIO";
            /** @description null = aplica a todos los países (hoy es siempre el caso real) */
            countryId?: number;
            /** @description null = aplica a todas las categorías de servicio */
            professionalCategoryId?: number;
            /** @default false */
            isRequired: boolean;
            /** @description null = no vence */
            validityDays?: number;
            /** @default true */
            requiresStaffReview: boolean;
            /** @default false */
            isVisibleToClient: boolean;
            /** @default 0 */
            sortOrder: number;
        };
        UpdateProfessionalDocumentTypeRequestDTO: {
            /** @example BG_CHECK_CRIMINAL_PY */
            code?: string;
            name?: string;
            description?: string;
            /** @enum {string} */
            category?: "BACKGROUND_CHECK" | "QUALIFICATION" | "PORTFOLIO";
            /** @description null = aplica a todos los países (hoy es siempre el caso real) */
            countryId?: number;
            /** @description null = aplica a todas las categorías de servicio */
            professionalCategoryId?: number;
            /** @default false */
            isRequired: boolean;
            /** @description null = no vence */
            validityDays?: number;
            /** @default true */
            requiresStaffReview: boolean;
            /** @default false */
            isVisibleToClient: boolean;
            /** @default 0 */
            sortOrder: number;
            /** @description Desactiva el tipo sin borrarlo — deja de aplicarse a profesionales nuevos */
            isActive?: boolean;
        };
        CreateProfessionalDocumentRequestDTO: {
            /** @description referenceId (UUID) del ProfessionalDocumentTypes del catálogo — nunca el id interno, ver .agents/rules/database-conventions.md */
            professionalDocumentTypeReferenceId: string;
            /** @description Fecha de emisión declarada del documento */
            issuedAt?: string;
        };
        ProfessionalDocumentResponseDTO: {
            referenceId: string;
            professionalDocumentType: components["schemas"]["ProfessionalDocumentTypeResponseDTO"];
            /** @description Key de S3 — el cliente resuelve la URL presignada vía GET /uploads/presigned-url, mismo patrón que Services.images. `null` si la cuenta del profesional fue anonimizada (I-01): el objeto real se borra de S3, la fila se conserva como registro de que existió una verificación. */
            fileKey?: string;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
            /** Format: date-time */
            issuedAt?: string;
            /** Format: date-time */
            expiresAt?: string;
            /** Format: date-time */
            reviewedAt?: string;
            rejectionReason?: string;
            /** Format: date-time */
            createdAt: string;
        };
        MyDocumentStatusResponseDTO: {
            documentType: components["schemas"]["ProfessionalDocumentTypeResponseDTO"];
            document?: components["schemas"]["ProfessionalDocumentResponseDTO"];
        };
        MyDocumentsListResponseDTO: {
            data: components["schemas"]["MyDocumentStatusResponseDTO"][];
        };
        ProfessionalDocumentsListResponseDTO: {
            data: components["schemas"]["ProfessionalDocumentResponseDTO"][];
        };
        AdminQueueProfessionalSummaryResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
        };
        AdminProfessionalDocumentResponseDTO: {
            referenceId: string;
            professionalDocumentType: components["schemas"]["ProfessionalDocumentTypeResponseDTO"];
            /** @description Key de S3 — el cliente resuelve la URL presignada vía GET /uploads/presigned-url, mismo patrón que Services.images. `null` si la cuenta del profesional fue anonimizada (I-01): el objeto real se borra de S3, la fila se conserva como registro de que existió una verificación. */
            fileKey?: string;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
            /** Format: date-time */
            issuedAt?: string;
            /** Format: date-time */
            expiresAt?: string;
            /** Format: date-time */
            reviewedAt?: string;
            rejectionReason?: string;
            /** Format: date-time */
            createdAt: string;
            professional: components["schemas"]["AdminQueueProfessionalSummaryResponseDTO"];
        };
        AdminProfessionalDocumentsListResponseDTO: {
            data: components["schemas"]["AdminProfessionalDocumentResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ReviewProfessionalDocumentRequestDTO: {
            /** @enum {string} */
            status: "APPROVED" | "REJECTED";
            /** @description Obligatorio cuando status=REJECTED */
            rejectionReason?: string;
        };
        CreatePortfolioItemRequestDTO: {
            /** @description Descripción breve de la foto/trabajo */
            caption?: string;
        };
        PortfolioItemResponseDTO: {
            referenceId: string;
            /** @description Key de S3 — el cliente resuelve la URL presignada vía GET /uploads/presigned-url, mismo patrón que ProfessionalDocuments.fileKey. */
            fileKey: string;
            caption?: string;
            sortOrder: number;
            isVisible: boolean;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED";
            /** Format: date-time */
            reviewedAt?: string;
            rejectionReason?: string;
            /** Format: date-time */
            createdAt: string;
        };
        PortfolioItemsListResponseDTO: {
            data: components["schemas"]["PortfolioItemResponseDTO"][];
        };
        UpdatePortfolioItemRequestDTO: {
            /** @description Descripción breve de la foto/trabajo */
            caption?: string;
            /** @description Orden de aparición en la galería (menor = primero) */
            sortOrder?: number;
            /** @description Ocultado reactivo por el propio profesional — independiente del estado de revisión */
            isVisible?: boolean;
        };
        AdminPortfolioItemResponseDTO: {
            referenceId: string;
            /** @description Key de S3 — el cliente resuelve la URL presignada vía GET /uploads/presigned-url, mismo patrón que ProfessionalDocuments.fileKey. */
            fileKey: string;
            caption?: string;
            sortOrder: number;
            isVisible: boolean;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED";
            /** Format: date-time */
            reviewedAt?: string;
            rejectionReason?: string;
            /** Format: date-time */
            createdAt: string;
            professional: components["schemas"]["AdminQueueProfessionalSummaryResponseDTO"];
        };
        AdminPortfolioItemsListResponseDTO: {
            data: components["schemas"]["AdminPortfolioItemResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ReviewPortfolioItemRequestDTO: {
            /** @enum {string} */
            status: "APPROVED" | "REJECTED";
            /** @description Obligatorio cuando status=REJECTED */
            rejectionReason?: string;
        };
        MaterialCatalogItemResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            categoryId: number;
            /** @description País — null si aplica a todos */
            countryId?: number;
            name: string;
            unit: string;
            /** @enum {string} */
            qualityTier: "BASIC" | "STANDARD" | "PREMIUM";
            /** @description Precio sugerido, no regulado */
            defaultPrice: number;
            isActive: boolean;
        };
        MaterialCatalogListResponseDTO: {
            data: components["schemas"]["MaterialCatalogItemResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        CreateMaterialCatalogItemRequestDTO: {
            /** @description Categoría de servicio a la que aplica */
            categoryId: number;
            /** @description País — omitir para que aplique a todos los países */
            countryId?: number;
            /** @example Cerámica esmaltada 30x30 */
            name: string;
            /** @example m2 */
            unit: string;
            /** @enum {string} */
            qualityTier: "BASIC" | "STANDARD" | "PREMIUM";
            /**
             * @description Precio SUGERIDO — no es un precio regulado ni fijo
             * @example 45000
             */
            defaultPrice: number;
            /** @default true */
            isActive: boolean;
        };
        UpdateMaterialCatalogItemRequestDTO: {
            /** @description Categoría de servicio a la que aplica */
            categoryId?: number;
            /** @description País — omitir para que aplique a todos los países */
            countryId?: number;
            /** @example Cerámica esmaltada 30x30 */
            name?: string;
            /** @example m2 */
            unit?: string;
            /** @enum {string} */
            qualityTier?: "BASIC" | "STANDARD" | "PREMIUM";
            /**
             * @description Precio SUGERIDO — no es un precio regulado ni fijo
             * @example 45000
             */
            defaultPrice?: number;
            /** @default true */
            isActive: boolean;
        };
        BudgetLineItemInputDTO: {
            /** @enum {string} */
            itemType: "MATERIAL" | "LABOR" | "OTHER";
            /** @description referenceId de MaterialCatalog — omitir si es un ítem libre */
            catalogItemReferenceId?: string;
            /** @example Cerámica esmaltada 30x30 */
            description: string;
            /** @example 12 */
            quantity: number;
            /**
             * @description Precio unitario — puede diferir del defaultPrice del catálogo (es solo sugerido)
             * @example 45000
             */
            unitPrice: number;
            /**
             * @description REQUIRED: siempre se hace. OPTIONAL: el cliente decide. ALTERNATIVE: el cliente elige una por alternativeGroup.
             * @default REQUIRED
             * @enum {string}
             */
            selectionType: "REQUIRED" | "OPTIONAL" | "ALTERNATIVE";
            /**
             * @description Obligatorio si selectionType = ALTERNATIVE (p. ej. "repuesto"); se ignora en los demás tipos.
             * @example repuesto
             */
            alternativeGroup?: string;
        };
        BudgetOptionInputDTO: {
            /** @example Estándar */
            label: string;
            description?: string;
            /** @example 8 */
            estimatedHours?: number;
            lineItems: components["schemas"]["BudgetLineItemInputDTO"][];
        };
        ReplaceBudgetOptionsRequestDTO: {
            options: components["schemas"]["BudgetOptionInputDTO"][];
        };
        BudgetLineItemResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            itemType: "MATERIAL" | "LABOR" | "OTHER";
            /** @description null si es un ítem libre */
            catalogItemReferenceId?: string;
            description: string;
            quantity: number;
            unitPrice: number;
            /** @description quantity * unitPrice, recalculado server-side */
            subtotal: number;
            /** @enum {string} */
            selectionType: "REQUIRED" | "OPTIONAL" | "ALTERNATIVE";
            /** @description Solo en ítems ALTERNATIVE */
            alternativeGroup?: string;
            /** @description Si el ítem entra en la selección vigente (ver totalPrice) */
            isSelected: boolean;
        };
        BudgetOptionResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            label: string;
            description?: string;
            /** @description Total de la selección vigente (ítems con isSelected), recalculado server-side. Antes de aceptar: obligatorios + primera alternativa de cada grupo. */
            totalPrice: number;
            /** @description Total mínimo posible (sin opcionales, alternativa más barata) */
            minTotalPrice: number;
            /** @description Total máximo posible (todos los opcionales, alternativa más cara) */
            maxTotalPrice: number;
            /** @enum {string} */
            kind: "PROPOSAL" | "ADDITIONAL";
            /**
             * @description Solo en presupuestos adicionales (kind = ADDITIONAL)
             * @enum {string}
             */
            additionalStatus?: "PENDING" | "ACCEPTED" | "REJECTED";
            estimatedHours?: number;
            isSelected: boolean;
            lineItems: components["schemas"]["BudgetLineItemResponseDTO"][];
        };
        BudgetOptionsListResponseDTO: {
            data: components["schemas"]["BudgetOptionResponseDTO"][];
        };
        SelectBudgetItemsRequestDTO: {
            /** @description referenceId de los ítems opcionales y alternativos elegidos. Puede omitirse solo si el presupuesto no tiene alternativas. */
            selectedItemReferenceIds?: string[];
        };
        MyContractSummaryResponseDTO: {
            referenceId: string;
            /** @enum {string} */
            status: "DRAFT" | "PENDING_CLIENT_SIGNATURE" | "PENDING_PROFESSIONAL_SIGNATURE" | "SIGNED" | "CANCELLED";
            /** @description referenceId (UUID público) del servicio al que pertenece el contrato (DEF-BE-056) */
            serviceReferenceId: string;
            serviceTitle: string;
            /** Format: date-time */
            createdAt: string;
            pdfAvailable: boolean;
        };
        MyContractsListResponseDTO: {
            data: components["schemas"]["MyContractSummaryResponseDTO"][];
        };
        ContractServiceSnapshotDTO: {
            title: string;
            description: string;
            categoryName: string;
        };
        ContractBudgetOptionSnapshotDTO: {
            label: string;
            description?: string;
            totalPrice: number;
            estimatedHours?: number;
        };
        ContractLineItemSnapshotDTO: {
            /** @enum {string} */
            itemType: "MATERIAL" | "LABOR" | "OTHER";
            /**
             * @description Tipo de ítem elegido (H-06). Ausente en contratos generados antes de la selección por ítems.
             * @enum {string}
             */
            selectionType?: "REQUIRED" | "OPTIONAL" | "ALTERNATIVE";
            /** @description Grupo de la alternativa elegida */
            alternativeGroup?: string;
            /** @description null si era un ítem libre */
            catalogItemName?: string;
            description: string;
            quantity: number;
            unitPrice: number;
            subtotal: number;
        };
        ContractContentSnapshotDTO: {
            service: components["schemas"]["ContractServiceSnapshotDTO"];
            budgetOption: components["schemas"]["ContractBudgetOptionSnapshotDTO"];
            lineItems: components["schemas"]["ContractLineItemSnapshotDTO"][];
        };
        LegalTermsVersionSummaryDTO: {
            referenceId: string;
            version: string;
            contentUrl: string;
        };
        ContractResponseDTO: {
            /** @description referenceId (UUID) público */
            referenceId: string;
            /** @enum {string} */
            status: "DRAFT" | "PENDING_CLIENT_SIGNATURE" | "PENDING_PROFESSIONAL_SIGNATURE" | "SIGNED" | "CANCELLED";
            /**
             * @description Rol de quien pide el contrato — permite a mobile/web mostrar "pendiente de tu firma" vs. "pendiente de la firma de la otra parte" sin exponer clientUserId/professionalId.
             * @enum {string}
             */
            viewerRole: "CLIENT" | "PROFESSIONAL";
            contentSnapshot: components["schemas"]["ContractContentSnapshotDTO"];
            /** @description null si todavía no hay ninguna versión publicada de este tipo */
            legalTermsVersion?: components["schemas"]["LegalTermsVersionSummaryDTO"];
            /** Format: date-time */
            clientSignedAt?: string;
            /** Format: date-time */
            professionalSignedAt?: string;
            /** @description true solo cuando status = SIGNED */
            pdfAvailable: boolean;
        };
        SignContractRequestDTO: {
            /** @description Nombre completo tipeado por quien firma */
            fullName: string;
            /** @description Checkbox "Leí y acepto el contenido de este contrato" — debe venir en true */
            accepted: boolean;
        };
        ContractPdfResponseDTO: {
            /** @description URL presignada al PDF firmado, expira según S3_PRESIGNED_URL_EXPIRES_IN */
            url: string;
        };
        ContractAuditResponseDTO: {
            referenceId: string;
            /** @enum {string} */
            status: "DRAFT" | "PENDING_CLIENT_SIGNATURE" | "PENDING_PROFESSIONAL_SIGNATURE" | "SIGNED" | "CANCELLED";
            serviceReferenceId: string;
            clientReferenceId: string;
            professionalReferenceId: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            clientSignedAt?: string;
            /** Format: date-time */
            professionalSignedAt?: string;
            pdfAvailable: boolean;
        };
        ContractsAuditListResponseDTO: {
            data: components["schemas"]["ContractAuditResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        TipConfigResponseDTO: {
            /** @example true */
            isEnabled: boolean;
            /**
             * @description Informativo — el frontend debe mostrar el paso de propina como no salteable cuando es true. El backend no bloquea la creación del pago si el cliente no deja propina (ver decisions.md).
             * @example false
             */
            isMandatory: boolean;
            /**
             * @example [
             *       10,
             *       15,
             *       20
             *     ]
             */
            suggestedPercentages: number[];
            /** @example true */
            allowFreeAmount: boolean;
        };
        CreateTipRequestDTO: {
            /**
             * @description PERCENTAGE calcula el monto server-side desde `percentage`. FIXED/FREE mandan `amount` directo — la distinción entre ambos es de UI/analítica (preset vs. monto libre), no cambia el cálculo.
             * @example PERCENTAGE
             * @enum {string}
             */
            mode: "PERCENTAGE" | "FIXED" | "FREE";
            /**
             * @description Requerido cuando mode=PERCENTAGE (1-100).
             * @example 10
             */
            percentage?: number;
            /**
             * @description Requerido cuando mode=FIXED o mode=FREE.
             * @example 15000
             */
            amount?: number;
        };
        AuditLogResponseDTO: {
            id: string;
            tableName: string;
            recordId: string;
            operationType: string;
            oldData?: Record<string, never>;
            newData?: Record<string, never>;
            /** Format: date-time */
            changedAt: string;
            changedBy: string;
            reason?: string;
        };
        AuditLogsListResponseDTO: {
            data: components["schemas"]["AuditLogResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        DeletionRequestResponseDTO: {
            /**
             * @example PENDING_DELETION
             * @enum {string}
             */
            status: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            /** Format: date-time */
            deletionRequestedAt: string;
            /**
             * Format: date-time
             * @description Fecha en la que se anonimizará la cuenta si no se cancela antes. En una cuenta sin verificar (status DELETED) el borrado es inmediato y coincide con deletionRequestedAt.
             */
            deletionScheduledAt: string;
        };
        DeletionCancelResponseDTO: {
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
        };
        CreateDisputeRequestDTO: {
            /** @enum {string} */
            reason: "SERVICE_NOT_PROVIDED" | "POOR_SERVICE_QUALITY" | "OVERCHARGE" | "DUPLICATE_PAYMENT" | "FRAUD" | "OTHER";
            /**
             * @description Explicación del reclamo
             * @example El profesional nunca llegó al domicilio pactado
             */
            description: string;
            /** @description Keys de S3 de evidencia adjunta (fotos, comprobantes) */
            evidenceKeys?: string[];
        };
        DisputePartyResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
        };
        DisputeResponseDTO: {
            /** @description referenceId (UUID) público de la disputa */
            referenceId: string;
            /** @description referenceId (UUID) del pago disputado */
            paymentReferenceId: string;
            /** @enum {string} */
            reason: "SERVICE_NOT_PROVIDED" | "POOR_SERVICE_QUALITY" | "OVERCHARGE" | "DUPLICATE_PAYMENT" | "FRAUD" | "OTHER";
            description: string;
            evidenceKeys: string[];
            /** @enum {string} */
            status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED" | "WITHDRAWN";
            openedBy: components["schemas"]["DisputePartyResponseDTO"];
            adjudicatedBy?: components["schemas"]["DisputePartyResponseDTO"];
            /** @enum {string} */
            resolution?: "FULL_REFUND" | "PARTIAL_REFUND" | "NO_REFUND" | "OTHER_REMEDY";
            resolutionNotes?: string;
            /** @description Solo si resolution es FULL_REFUND/PARTIAL_REFUND */
            refundAmount?: number;
            /** Format: date-time */
            resolvedAt?: string;
            /** Format: date-time */
            createdAt: string;
        };
        DisputesListResponseDTO: {
            data: components["schemas"]["DisputeResponseDTO"][];
        };
        DisputesQueueResponseDTO: {
            data: components["schemas"]["DisputeResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        ResolveDisputeRequestDTO: {
            /** @enum {string} */
            resolution: "FULL_REFUND" | "PARTIAL_REFUND" | "NO_REFUND" | "OTHER_REMEDY";
            /**
             * @description Motivo de la adjudicación, visible en el registro contable
             * @example Se verificó con el profesional: el reclamo es procedente
             */
            resolutionNotes: string;
            /**
             * @description Obligatorio si resolution es FULL_REFUND o PARTIAL_REFUND. Validado también por PaymentDbService.executeRefund contra el monto disponible del pago.
             * @example 100
             */
            refundAmount?: number;
        };
        CreateRefundRequestDTO: {
            /** @description Por qué se pide el reembolso */
            reason: string;
            /**
             * @description Monto pedido. Sin monto: todo lo reembolsable.
             * @example 50000
             */
            amount?: number;
        };
        RefundRequestResponseDTO: {
            referenceId: string;
            /** @description referenceId del pago */
            paymentReferenceId: string;
            /** @description null = todo lo reembolsable */
            amount?: number;
            /** @example PYG */
            currencyCode: string;
            reason: string;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
            decisionReason?: string;
            /** Format: date-time */
            decidedAt?: string;
            /** Format: date-time */
            createdAt: string;
        };
        RefundRequestsListResponseDTO: {
            data: components["schemas"]["RefundRequestResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        RefundRequesterResponseDTO: {
            referenceId: string;
            firstName: string;
            lastName: string;
        };
        AdminRefundRequestResponseDTO: {
            referenceId: string;
            /** @description referenceId del pago */
            paymentReferenceId: string;
            /** @description null = todo lo reembolsable */
            amount?: number;
            /** @example PYG */
            currencyCode: string;
            reason: string;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
            decisionReason?: string;
            /** Format: date-time */
            decidedAt?: string;
            /** Format: date-time */
            createdAt: string;
            requestedBy: components["schemas"]["RefundRequesterResponseDTO"];
            /** @description referenceId del staff que decidió */
            decidedBy?: string;
            /** @description referenceId de la transacción REFUND */
            refundTransactionRef?: string;
            /**
             * Format: date-time
             * @description Inicio de un reembolso en curso; null si no hay ninguno
             */
            processingAt?: string | null;
            /** @enum {string} */
            paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            paymentTotalAmount: number;
            /** @description Saldo que todavía admite reembolso */
            refundableAmount: number;
        };
        AdminRefundRequestsListResponseDTO: {
            data: components["schemas"]["AdminRefundRequestResponseDTO"][];
            pagination: components["schemas"]["PaginationResponseDTO"];
        };
        DecideRefundRequestDTO: {
            /** @description Motivo de la decisión; el usuario lo ve */
            decisionReason: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    HealthController_check: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The Health Check is successful */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example ok */
                        status?: string;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       }
                         *     }
                         */
                        info?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /** @example {} */
                        error?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       }
                         *     }
                         */
                        details?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description The Health Check is not successful */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example error */
                        status?: string;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       }
                         *     }
                         */
                        info?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /**
                         * @example {
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        error?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        } | null;
                        /**
                         * @example {
                         *       "database": {
                         *         "status": "up"
                         *       },
                         *       "redis": {
                         *         "status": "down",
                         *         "message": "Could not connect"
                         *       }
                         *     }
                         */
                        details?: {
                            [key: string]: {
                                status: string;
                            } & {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
        };
    };
    HealthController_details: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_captchaConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptchaConfigResponseDTO"];
                };
            };
        };
    };
    AuthApiController_login: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `login`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginUserDTO"];
            };
        };
        responses: {
            /** @description Usuario logueado exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginUserResponseDTO"];
                };
            };
            /** @description Credenciales inválidas. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedException"];
                };
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description ACCOUNT_TEMPORARILY_LOCKED (con retryAfter) o límite por IP. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_loginMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginMfaDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginUserResponseDTO"];
                };
            };
            /** @description MFA_INVALID_CODE, o MFA_CHALLENGE_EXPIRED (volver a iniciar sesión). */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Límite por IP. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_UNAVAILABLE. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_createPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePasswordDTO"];
            };
        };
        responses: {
            /** @description Credenciales creadas correctamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_changePassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserPasswordDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_changeExpiredPassword: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `login`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeExpiredPasswordDTO"];
            };
        };
        responses: {
            /** @description Contraseña actualizada correctamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordResponseDTO"];
                };
            };
            /** @description La nueva contraseña no cumple la política de complejidad. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description INVALID_CREDENTIALS: mismo 401 para usuario inexistente, sin contraseña, sin verificar (se reenvía la verificación) o contraseña actual incorrecta. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_forgotPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ForgotUserPasswordDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_nonce: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Nonce generado correctamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NonceResponseDTO"];
                };
            };
        };
    };
    AuthApiController_publicKey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Clave pública obtenida correctamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicKeyResponseDTO"];
                };
            };
        };
    };
    AuthApiController_me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Perfil obtenido con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeResponseDTO"];
                };
            };
            /** @description Token inválido o expirado. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_updateMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeRequestDTO"];
            };
        };
        responses: {
            /** @description Perfil actualizado con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeResponseDTO"];
                };
            };
            /** @description Datos inválidos. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Token inválido o expirado. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_refreshToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tokens renovados con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefreshTokenResponseDTO"];
                };
            };
            /** @description Refresh token inválido, expirado o sesión revocada. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_scope: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Scope del usuario obtenido con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserScopeResponseDTO"];
                };
            };
        };
    };
    AuthApiController_verifyEmail: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyEmailDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_sendVerificationEmail: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `email`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmailSendRequestDTO"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountEmailAcceptedResponseDTO"];
                };
            };
            /** @description Solicitud inválida. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    sendCreatePasswordEmail: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `email`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmailSendRequestDTO"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountEmailAcceptedResponseDTO"];
                };
            };
            /** @description Solicitud inválida. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthApiController_sendPasswordResetEmail: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `reset`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmailSendRequestDTO"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountEmailAcceptedResponseDTO"];
                };
            };
            /** @description Solicitud inválida. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthSessionsApiController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sesiones obtenidas con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponseDTO"][];
                };
            };
            /** @description Token inválido o expirado, o sesión ya cerrada. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthSessionsApiController_revoke: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sesión cerrada. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Token inválido o expirado, o sesión ya cerrada. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No existe, no es del usuario o ya no está vigente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthSessionsApiController_revokeOthers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cantidad de sesiones cerradas. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevokedSessionsResponseDTO"];
                };
            };
            /** @description Token inválido o expirado, o sesión ya cerrada. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CURRENT_SESSION_UNKNOWN: el access token no identifica la sesión actual. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthMfaApiController_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MfaStatusResponseDTO"];
                };
            };
            /** @description Token inválido o expirado, o sesión ya cerrada. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthMfaApiController_enroll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnrollMfaRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MfaEnrollmentResponseDTO"];
                };
            };
            /** @description MFA_INVALID_CREDENTIALS. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_ALREADY_ENABLED. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_TOO_MANY_ATTEMPTS. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_UNAVAILABLE. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthMfaApiController_confirm: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmMfaRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MfaRecoveryCodesResponseDTO"];
                };
            };
            /** @description MFA_INVALID_CODE. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_NOT_PENDING. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_TOO_MANY_ATTEMPTS. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_UNAVAILABLE. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthMfaApiController_disable: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DisableMfaRequestDTO"];
            };
        };
        responses: {
            /** @description MFA desactivado. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_INVALID_CREDENTIALS: contraseña o código incorrectos. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_TOO_MANY_ATTEMPTS. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_UNAVAILABLE. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthMfaApiController_regenerateRecoveryCodes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegenerateRecoveryCodesRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MfaRecoveryCodesResponseDTO"];
                };
            };
            /** @description MFA_INVALID_CODE. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_NOT_ENABLED. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_TOO_MANY_ATTEMPTS. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description MFA_UNAVAILABLE. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UploadsController_uploadImage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileInfoResponseDTO"];
                };
            };
        };
    };
    UploadsController_uploadDocument: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileInfoResponseDTO"];
                };
            };
        };
    };
    UploadsController_uploadAvatar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileInfoResponseDTO"];
                };
            };
        };
    };
    UploadsController_uploadMerchantDocs: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description Archivo: documentFrontImage (Max: 1)
                     */
                    documentFrontImage: string;
                    /**
                     * Format: binary
                     * @description Archivo: documentBackImage (Max: 1)
                     */
                    documentBackImage: string;
                    /**
                     * Format: binary
                     * @description Archivo: commercialInvoiceImage (Max: 1)
                     */
                    commercialInvoiceImage: string;
                    /**
                     * Format: binary
                     * @description Archivo: businessLicenseImage (Max: 1)
                     */
                    businessLicenseImage: string;
                    /**
                     * Format: binary
                     * @description Archivo: storefrontImage (Max: 1)
                     */
                    storefrontImage: string;
                };
            };
        };
        responses: {
            /** @description Documentos subidos exitosamente. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UploadsController_getPresignedUrl: {
        parameters: {
            query: {
                /** @description Clave S3 del archivo */
                key: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        url?: string;
                    };
                };
            };
        };
    };
    UploadsController_getFileInfo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Nombre del archivo */
                filename: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UploadsController_deleteFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Nombre del archivo */
                filename: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message?: string;
                    };
                };
            };
        };
    };
    AdminRolesApiController_getAllRoles: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Estado del rol */
                isActive?: boolean;
                /** @description Filtro de búsqueda */
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de roles obtenida exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RoleListResponseDTO"];
                };
            };
        };
    };
    AdminRolesApiController_createRole: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRoleRequestDTO"];
            };
        };
        responses: {
            /** @description Rol creado exitosamente. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RoleResponseDTO"];
                };
            };
            /** @description No autorizado. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya existe un rol con ese nombre. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRolesApiController_getRoleById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador del rol */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Rol obtenido exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RoleWithPermissionsResponseDTO"];
                };
            };
            /** @description Rol no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRolesApiController_updateRole: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador del rol */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRoleRequestDTO"];
            };
        };
        responses: {
            /** @description Rol actualizado exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RoleResponseDTO"];
                };
            };
            /** @description Rol no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya existe un rol con ese nombre. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersRolesApiController_getUserWithRoles: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador del usuario */
                userId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuario con roles y permisos obtenido exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserWithRolesResponseDTO"];
                };
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersRolesApiController_assignRolesToUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador del usuario */
                userId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignRolesToUserRequestDTO"];
            };
        };
        responses: {
            /** @description Roles asignados exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRoleAssignmentResponseDTO"];
                };
            };
            /** @description Roles inválidos o inactivos. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario o roles no encontrados. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersRolesApiController_assignPermissionsToUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador del usuario */
                userId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignPermissionsToUserRequestDTO"];
            };
        };
        responses: {
            /** @description Permisos directos asignados exitosamente. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserPermissionAssignmentResponseDTO"];
                };
            };
            /** @description Usuario o permisos no encontrados. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OnboardingController_onboarding: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `register`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OnboardingUserRequestDTO"];
            };
        };
        responses: {
            /** @description Registro aceptado. */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OnboardingUserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Credenciales inválidas. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedException"];
                };
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Error interno del servidor al procesar la solicitud. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_findAll: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
                orderBy?: string;
                orderDir?: "asc" | "desc";
                startDate?: string;
                endDate?: string;
                /** @description Nombre, apellido o correo (parcial, sin distinguir mayúsculas; cada palabra debe coincidir) */
                name?: string;
                email?: string;
                documentNumber?: string;
                status?: "ACTIVE" | "BLOCKED" | "DELETED" | "INACTIVE" | "REFUSED" | "PENDING_VERIFICATION" | "PENDING_DELETION";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuarios obtenidos exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsersListResponseDTO"];
                };
            };
            /** @description Credenciales inválidas. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Sin permisos suficientes. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getEditContext: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuario obtenido exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetEditContextResponseDTO"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Unauthorized",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "Token inválido o expirado"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Forbidden",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "No tiene permisos para operar con tarjetas"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
            /** @description Internal Server Error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Internal Server Error",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "Error inesperado"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
        };
    };
    updateEditContext: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateEditContextRequestDTO"];
            };
        };
        responses: {
            /** @description Usuario actualizado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateEditContextResponseDTO"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Unauthorized",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "Token inválido o expirado"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Forbidden",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "No tiene permisos para operar con tarjetas"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
            /** @description Internal Server Error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "error": "Internal Server Error",
                     *       "errors": [
                     *         {
                     *           "field": "_",
                     *           "message": "Error inesperado"
                     *         }
                     *       ],
                     *       "timestamp": "2025-10-28T10:30:00-03:00"
                     *     }
                     */
                    "application/json": unknown;
                };
            };
        };
    };
    AdminUsersController_findOneByReference: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuario encontrado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description No tenés permisos para ver este usuario. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_updateByReference: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserRequestDTO"];
            };
        };
        responses: {
            /** @description Usuario actualizado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_deleteByReference: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuario eliminado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_resetMfa: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetUserMfaRequestDTO"];
            };
        };
        responses: {
            /** @description Verificación en dos pasos dada de baja */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Sin permiso, cuenta propia o cuenta de staff sin `admin:all`. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El usuario no tiene MFA activo. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Límite por usuario alcanzado; ver `Retry-After`. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Usuario encontrado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No tenés permisos para ver este usuario. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserRequestDTO"];
            };
        };
        responses: {
            /** @description Usuario actualizado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_block: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BlockUserRequestDTO"];
            };
        };
        responses: {
            /** @description Usuario bloqueado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminUsersController_unblock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UnblockUserRequestDTO"];
            };
        };
        responses: {
            /** @description Usuario desbloqueado exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponseDTO"];
                };
            };
            /** @description Solicitud mal formada, verifique los datos y/o parametros enviados. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Usuario no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminMfaController_reencrypt: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MfaReencryptResponseDTO"];
                };
            };
            /** @description Límite por usuario alcanzado; ver `Retry-After`. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalsController_getProfessionals: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
                /** @description Latitud para filtro geográfico */
                latitude?: number;
                /** @description Longitud para filtro geográfico */
                longitude?: number;
                /** @description Radio de búsqueda en km */
                radius?: number;
                /** @description Calificación mínima (0-5) */
                minRating?: number;
                /** @description Tarifa máxima por hora */
                maxPrice?: number;
                /** @description Filtrar solo disponibles */
                isAvailable?: boolean;
                /** @description Buscar por nombre o apellido del profesional (parcial, insensible a mayúsculas) */
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalsListResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_registerProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProfessionalRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getNearbyProfessionals: {
        parameters: {
            query: {
                /** @description Latitud del punto central */
                latitude: number;
                /** @description Longitud del punto central */
                longitude: number;
                /** @description Radio en km */
                radius?: number;
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"][];
                };
            };
        };
    };
    ProfessionalsController_searchBySkills: {
        parameters: {
            query: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Habilidades separadas por comas */
                skills: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalsListResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getTopRatedProfessionals: {
        parameters: {
            query?: {
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
                /** @description Cantidad máxima de resultados */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"][];
                };
            };
        };
    };
    ProfessionalsController_getMyProfessionalProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
            /** @description El usuario autenticado no tiene perfil profesional */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalsController_getProfessionalByReference: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Reference ID (UUID) público del profesional */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
            /** @description Profesional no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalsController_updateProfessionalByReference: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Reference ID (UUID) público del profesional */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfessionalRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getProfessionalById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
            /** @description Profesional no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalsController_updateProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfessionalRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_updateAvailability: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAvailabilityRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_updateLocation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfessionalLocationRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getProfessionalServices: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Filtrar por estado del servicio */
                status?: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
            };
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalServicesListResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getProfessionalReviews: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
            };
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalReviewsListResponseDTO"];
                };
            };
        };
    };
    ProfessionalsController_getProfessionalStats: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalStatsResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalsController_findAll: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
                /** @description Nombre, apellido, correo o n�mero de documento (parcial, sin distinguir may�sculas) */
                search?: string;
                status?: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminProfessionalsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalsController_getStatusHistory: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
            };
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalStatusHistoryResponseDTO"];
                };
            };
            /** @description Profesional no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminProfessionalsController_verifyProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyProfessionalRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalsController_suspendProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuspendProfessionalRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalsController_reactivateProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReactivateProfessionalRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDetailResponseDTO"];
                };
            };
            /** @description El profesional no está SUSPENDED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminProfessionalsExportController_export: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
                /** @description Latitud para filtro geográfico */
                latitude?: number;
                /** @description Longitud para filtro geográfico */
                longitude?: number;
                /** @description Radio de búsqueda en km */
                radius?: number;
                /** @description Calificación mínima (0-5) */
                minRating?: number;
                /** @description Tarifa máxima por hora */
                maxPrice?: number;
                /** @description Filtrar solo disponibles */
                isAvailable?: boolean;
                /** @description Buscar por nombre o apellido del profesional (parcial, insensible a mayúsculas) */
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Archivo CSV de profesionales */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_findAll: {
        parameters: {
            query?: {
                /** @description Límite máximo de notificaciones a retornar en la consulta */
                limit?: number;
                /** @description Cantidad de registros a omitir para paginación (Offset) */
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationResponseDTO"][];
                };
            };
        };
    };
    NotificationsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateNotificationRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationResponseDTO"];
                };
            };
        };
    };
    NotificationsController_findUnread: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationResponseDTO"][];
                };
            };
        };
    };
    NotificationsController_getUnreadCount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnreadCountResponseDTO"];
                };
            };
        };
    };
    NotificationsController_markAsRead: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador único de la notificación (MongoDB ObjectId) */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationResponseDTO"];
                };
            };
        };
    };
    NotificationsController_markAllAsRead: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador único de la notificación (MongoDB ObjectId) */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_stream: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_getVapidPublicKey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VapidPublicKeyResponseDTO"];
                };
            };
        };
    };
    NotificationsController_registerPushSubscription: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePushSubscriptionRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PushSubscriptionResponseDTO"];
                };
            };
        };
    };
    NotificationsController_removePushSubscription: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador público de la suscripción Web Push */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationsController_registerFcmToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateFcmTokenRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FcmTokenResponseDTO"];
                };
            };
        };
    };
    NotificationsController_removeFcmToken: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Identificador público del token FCM */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NotificationPreferencesController_getMyPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesResponseDTO"];
                };
            };
        };
    };
    NotificationPreferencesController_updateMyPreference: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateNotificationPreferenceRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesResponseDTO"];
                };
            };
        };
    };
    ServicesController_getServices: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Filtrar por estado */
                status?: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
                /** @description Latitud para filtro geográfico */
                latitude?: number;
                /** @description Longitud para filtro geográfico */
                longitude?: number;
                /** @description Radio en km */
                radius?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de servicios obtenida */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServicesListResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_createService: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `service_create`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateServiceRequestDTO"];
            };
        };
        responses: {
            /** @description Servicio creado exitosamente */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description Datos inválidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Límite por usuario alcanzado; ver `Retry-After`. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_getNearbyServices: {
        parameters: {
            query: {
                /** @description Latitud del punto central */
                latitude: number;
                /** @description Longitud del punto central */
                longitude: number;
                /** @description Radio en km */
                radius?: number;
                /** @description Filtrar por ID de categoría */
                categoryId?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicios cercanos obtenidos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"][];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_getMyServices: {
        parameters: {
            query?: {
                /** @description Filtrar por estado del servicio */
                status?: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
                /** @description Rol del usuario en el servicio */
                role?: "client" | "professional";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicios del usuario obtenidos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"][];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_getDashboardStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceStatsResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_getServiceById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicio encontrado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_updateService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateServiceRequestDTO"];
            };
        };
        responses: {
            /** @description Servicio actualizado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado para modificar este servicio */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_cancelService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelServiceRequestDTO"];
            };
        };
        responses: {
            /** @description Servicio cancelado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado para cancelar este servicio */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_acceptService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicio aceptado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado o no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Límite por usuario alcanzado; ver `Retry-After`. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_startService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicio iniciado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado o no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_completeService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Servicio completado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetailResponseDTO"];
                };
            };
            /** @description No autorizado o no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_getServiceRequests: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Solicitudes obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceRequestsListResponseDTO"];
                };
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_createServiceRequest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateServiceRequestRequestDTO"];
            };
        };
        responses: {
            /** @description Solicitud creada */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceRequestDetailResponseDTO"];
                };
            };
            /** @description No autorizado o no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServicesController_respondToServiceRequest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description ID UUID de la solicitud */
                requestId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RespondServiceRequestRequestDTO"];
            };
        };
        responses: {
            /** @description Solicitud respondida */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceRequestDetailResponseDTO"];
                };
            };
            /** @description No autorizado para responder esta solicitud */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Solicitud no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Límite por usuario alcanzado; ver `Retry-After`. */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServiceTypesController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceTypeResponseDTO"][];
                };
            };
        };
    };
    LocationsController_updateLocation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateLocationRequestDTO"];
            };
        };
        responses: {
            /** @description Ubicación actualizada con éxito. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LocationsController_setOnlineStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetOnlineStatusRequestDTO"];
            };
        };
        responses: {
            /** @description Estado online actualizado. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LocationsController_findNearbyProfessionals: {
        parameters: {
            query: {
                /** @description Latitud centro de búsqueda */
                latitude: number;
                /** @description Longitud centro de búsqueda */
                longitude: number;
                /** @description Radio máximo de búsqueda en kilómetros */
                radius?: number;
                /** @description Filtrar por ID interno de categoría */
                categoryId?: number;
                /** @description Número máximo de registros a retornar */
                limit?: number;
                /** @description Filtrar solo profesionales con estado disponible habilitado */
                availableOnly?: boolean;
                /** @description Filtrar solo profesionales conectados en tiempo real */
                onlineOnly?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Colección ordenada por proximidad. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NearbyProfessionalResponseDTO"][];
                };
            };
        };
    };
    LocationsController_getProfessionalLocation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del profesional */
                professionalReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalLocationResponseDTO"];
                };
            };
            /** @description Solo el propio profesional, un admin o un cliente con servicio activo. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Profesional inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LocationsController_getOnlineProfessionalsCount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OnlineCountResponseDTO"];
                };
            };
        };
    };
    LocationsController_getProfessionalsByArea: {
        parameters: {
            query: {
                /** @description Latitud mínima del cuadrante (Bounding Box) */
                minLat: number;
                /** @description Latitud máxima del cuadrante (Bounding Box) */
                maxLat: number;
                /** @description Longitud mínima del cuadrante (Bounding Box) */
                minLng: number;
                /** @description Longitud máxima del cuadrante (Bounding Box) */
                maxLng: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AreaProfessionalResponseDTO"][];
                };
            };
        };
    };
    LocationsController_calculateDistance: {
        parameters: {
            query: {
                /** @description Latitud del Punto A */
                lat1: number;
                /** @description Longitud del Punto A */
                lng1: number;
                /** @description Latitud del Punto B */
                lat2: number;
                /** @description Longitud del Punto B */
                lng2: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DistanceResponseDTO"];
                };
            };
        };
    };
    RealtimeController_createTicket: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateRealtimeTicketResponseDTO"];
                };
            };
            /** @description Sin access token válido */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Demasiados tickets pedidos */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no disponible */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `payment`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePaymentDto"];
            };
        };
        responses: {
            /** @description Pago creado exitosamente */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
            /** @description Ya existe un pago activo o cobrado para este servicio, o medio de pago vencido */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio no completado, o errorCode PAYMENT_AMOUNT_MISMATCH / PAYMENT_PROMOTION_NOT_APPLICABLE / PAYMENT_AMOUNT_NOT_PAYABLE / SERVICE_AMOUNT_UNKNOWN */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_findMethods: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de métodos de pago activos del usuario autenticado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodDetailResponseDTO"][];
                };
            };
        };
    };
    PaymentController_createMethod: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePaymentMethodRequestDTO"];
            };
        };
        responses: {
            /** @description Método de pago creado */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodDetailResponseDTO"];
                };
            };
        };
    };
    PaymentController_findMine: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de pagos del usuario autenticado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"][];
                };
            };
        };
    };
    PaymentController_findReceived: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReceivedPaymentsListResponseDTO"];
                };
            };
            /** @description El usuario no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_findReceivedOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId del pago cobrado */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReceivedPaymentResponseDTO"];
                };
            };
            /** @description El usuario no es profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Cobro inexistente o ajeno */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Pago encontrado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
            /** @description Pago no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePaymentDto"];
            };
        };
        responses: {
            /** @description Pago actualizado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
            /** @description Solo se pueden actualizar pagos pendientes */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description errorCode PAYMENT_AMOUNT_IMMUTABLE: amount, fee, platformFee, tax, totalAmount y currencyCode no se pueden editar en un pago creado; reembolsar y crear uno nuevo (DEF-BE-050) */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Pago cancelado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
            /** @description No tienes permisos para cancelar este pago */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_createCheckoutSession: {
        parameters: {
            query?: never;
            header?: {
                /** @description Token de captcha de un solo uso (acción `payment`). Obligatorio con CAPTCHA_MODE=enforce. */
                "X-Captcha-Token"?: string;
            };
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutSessionResponseDTO"];
                };
            };
            /** @description CAPTCHA_REQUIRED: falta el token, no es válido o es de otra acción. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description errorCode PAYMENT_NOT_PENDING: el pago ya no está PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description errorCode PAYMENT_GATEWAY_UNAVAILABLE | _UNAUTHORIZED | _REJECTED_REQUEST (504 _TIMEOUT) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description CAPTCHA_UNAVAILABLE: no se pudo verificar el captcha. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_getStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentStatusResponseDTO"];
                };
            };
            /** @description Ni dueño ni staff */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_updateMethod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del método de pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePaymentMethodDto"];
            };
        };
        responses: {
            /** @description Método de pago actualizado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodDetailResponseDTO"];
                };
            };
            /** @description Método de pago no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentController_deleteMethod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del método de pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Método de pago eliminado */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No se puede eliminar el único método de pago */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPaymentsController_reconcile: {
        parameters: {
            query?: {
                /** @description Antigüedad mínima en minutos (default 15; 0 = todos) */
                olderThanMinutes?: number;
                /** @description Máximo de pagos a revisar (default 50) */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReconcileResponseDTO"];
                };
            };
        };
    };
    AdminPaymentsController_pendingManualRefunds: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PendingManualRefundResponseDTO"][];
                };
            };
        };
    };
    AdminPaymentsController_confirmManualRefund: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId del pago */
                id: string;
                /** @description referenceId de la transacción de reembolso */
                refundId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmManualRefundRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
        };
    };
    AdminPaymentsController_export: {
        parameters: {
            query?: {
                /** @description Filtrar por ID de usuario */
                userId?: number;
                /** @description Filtrar por ID de profesional */
                professionalId?: number;
                /** @description Filtrar por estado del pago */
                status?: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Archivo CSV de pagos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPaymentsController_findAll: {
        parameters: {
            query?: {
                /** @description Filtrar por ID de usuario */
                userId?: number;
                /** @description Filtrar por ID de profesional */
                professionalId?: number;
                /** @description Filtrar por estado del pago */
                status?: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIAL_REFUNDED" | "CANCELLED" | "PROCESSING" | "COMPLETED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de pagos obtenida */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"][];
                };
            };
        };
    };
    AdminPaymentsController_getSummary: {
        parameters: {
            query?: {
                /** @description Filtrar por ID de usuario */
                userId?: number;
                /** @description Filtrar por ID de profesional */
                professionalId?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resumen obtenido */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentSummaryResponseDTO"];
                };
            };
        };
    };
    AdminPaymentsController_getTrends: {
        parameters: {
            query?: {
                /** @description Número de días a analizar */
                days?: number;
                /** @description Filtrar por ID de usuario */
                userId?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tendencias obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentTrendsResponseDTO"];
                };
            };
        };
    };
    AdminPaymentsController_refund: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefundPaymentDto"];
            };
        };
        responses: {
            /** @description Reembolso procesado (campo refund con method y reason) */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentDetailResponseDTO"];
                };
            };
            /** @description El monto del reembolso excede el disponible */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPaymentsController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId del pago */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminPaymentDetailResponseDTO"];
                };
            };
            /** @description Pago inexistente */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TaxConfigController_getConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TaxConfigResponseDTO"];
                };
            };
        };
    };
    PromotionsController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de promociones */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"][];
                };
            };
        };
    };
    PromotionsController_findActive: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de promociones activas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"][];
                };
            };
        };
    };
    PromotionsController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la promoción */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Promoción encontrada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"];
                };
            };
            /** @description Promoción no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PromotionsController_validatePromotion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ValidatePromotionRequestDTO"];
            };
        };
        responses: {
            /** @description Resultado de validación */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionValidateResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PromotionsController_applyPromotion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplyPromotionRequestDTO"];
            };
        };
        responses: {
            /** @description Resultado de la aplicación */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionApplyResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPromotionsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePromotionRequestDTO"];
            };
        };
        responses: {
            /** @description Promoción creada exitosamente */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"];
                };
            };
            /** @description El código de promoción ya existe */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPromotionsController_getStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionStatsResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPromotionsController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la promoción */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Promoción actualizada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Promoción no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminPromotionsController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la promoción */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Promoción desactivada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PromotionDetailResponseDTO"];
                };
            };
            /** @description No autorizado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Promoción no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRatingRequestDTO"];
            };
        };
        responses: {
            /** @description Calificación creada exitosamente */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"];
                };
            };
            /** @description Datos inválidos o calificación duplicada */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_createProfessionalToClientRating: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProfessionalToClientRatingRequestDTO"];
            };
        };
        responses: {
            /** @description Calificación creada exitosamente */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"];
                };
            };
            /** @description Datos inválidos o calificación duplicada */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El usuario autenticado no tiene perfil profesional */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Cliente no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_getRecentRatings: {
        parameters: {
            query?: {
                /** @description Cantidad máxima de resultados */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificaciones recientes obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    RatingsController_getTopRatedProfessionals: {
        parameters: {
            query?: {
                /** @description Cantidad máxima de resultados */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de profesionales mejor calificados */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopRatedProfessionalResponseDTO"][];
                };
            };
        };
    };
    RatingsController_findByUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del usuario */
                userId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificaciones del usuario obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    RatingsController_getUserRatingStats: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del usuario */
                userId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas del usuario obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRatingStatsResponseDTO"];
                };
            };
        };
    };
    RatingsController_getMyRatingStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas del usuario autenticado obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRatingStatsResponseDTO"];
                };
            };
        };
    };
    RatingsController_findByProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                professionalId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificaciones del profesional obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    RatingsController_getClientRatings: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                professionalId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificaciones de clientes obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    RatingsController_getAverageRating: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del profesional */
                professionalId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas de calificaciones obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalRatingStatsResponseDTO"];
                };
            };
        };
    };
    RatingsController_findByServiceRequest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la solicitud de servicio */
                serviceRequestId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificaciones de la solicitud obtenidas exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    RatingsController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la calificación */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificación encontrada exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"];
                };
            };
            /** @description Calificación no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la calificación */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Calificación eliminada exitosamente */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No tienes permisos para eliminar esta calificación */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la calificación */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRatingRequestDTO"];
            };
        };
        responses: {
            /** @description Calificación actualizada exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"];
                };
            };
            /** @description No se puede editar la calificación después de 24 horas */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No tienes permisos para editar esta calificación */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RatingsController_reportRating: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID de la calificación */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReportRatingRequestDTO"];
            };
        };
        responses: {
            /** @description Calificación reportada exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"];
                };
            };
            /** @description No puedes reportar tu propia calificación */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRatingsController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de calificaciones obtenida exitosamente */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingDetailResponseDTO"][];
                };
            };
        };
    };
    CategoriesController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de categorías activas. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"][];
                };
            };
        };
    };
    CategoriesController_findMainCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de categorías raíz. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"][];
                };
            };
        };
    };
    CategoriesController_findSubcategories: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría padre */
                parentId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de subcategorías. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"][];
                };
            };
            /** @description Categoría padre no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CategoriesController_searchCategories: {
        parameters: {
            query: {
                /** @description Término o palabra clave de búsqueda */
                q: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resultados de búsqueda. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"][];
                };
            };
        };
    };
    CategoriesController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Categoría encontrada. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CategoriesController_findBySlug: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Slug único estructurado url-ready */
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Categoría encontrada. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría no encontrada por el slug provisto. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CategoriesController_getCategoryStats: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadísticas de la categoría. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryStatsResponseDTO"];
                };
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCategoryDto"];
            };
        };
        responses: {
            /** @description Categoría creada exitosamente. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Datos de entrada inválidos. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya existe una categoría con este nombre. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_findAllWithRelations: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Árbol completo de categorías. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"][];
                };
            };
        };
    };
    AdminCategoriesController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría inexistente */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Categoría eliminada. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No se puede eliminar: tiene dependencias activas. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCategoryDto"];
            };
        };
        responses: {
            /** @description Categoría actualizada. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya existe otra categoría con este nombre. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_changeStatus: {
        parameters: {
            query: {
                /** @description Nuevo estado de la categoría */
                status: "ACTIVE" | "INACTIVE" | "PENDING";
            };
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estado actualizado. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminCategoriesController_toggleVisibility: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID de la categoría */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visibilidad actualizada. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryDetailResponseDTO"];
                };
            };
            /** @description Categoría no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminAnalyticsController_getDashboardStats: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Rango de tiempo predefinido */
                timeRange?: "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR";
                /** @description Tipo de análisis */
                type?: "users" | "professionals" | "services" | "payments" | "ratings" | "revenue" | "performance";
                /** @description ID de categoría para filtrar resultados */
                categoryId?: string;
                /** @description ID de ubicación para filtrar resultados */
                locationId?: string;
                /** @description ID de profesional para filtrar resultados */
                professionalId?: string;
                /** @description ID de usuario para filtrar resultados */
                userId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DashboardStatsResponseDTO"];
                };
            };
        };
    };
    AdminAnalyticsController_getCategoryPerformance: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Rango de tiempo predefinido */
                timeRange?: "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR";
                /** @description Tipo de análisis */
                type?: "users" | "professionals" | "services" | "payments" | "ratings" | "revenue" | "performance";
                /** @description ID de categoría para filtrar resultados */
                categoryId?: string;
                /** @description ID de ubicación para filtrar resultados */
                locationId?: string;
                /** @description ID de profesional para filtrar resultados */
                professionalId?: string;
                /** @description ID de usuario para filtrar resultados */
                userId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryPerformanceResponseDTO"];
                };
            };
        };
    };
    CountriesController_findAll: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Texto de búsqueda (nombre común/oficial o códigos ISO alfa-2/alfa-3) */
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Listado paginado de países. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetCountriesListResponseDTO"];
                };
            };
        };
    };
    CountriesController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del país */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Detalle del país. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountryResponseDTO"];
                };
            };
            /** @description País no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CurrenciesController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de monedas activas. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CurrencyResponseDTO"][];
                };
            };
        };
    };
    CurrenciesController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Código alfabético ISO 4217 */
                alphaCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Detalle de la moneda. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CurrencyResponseDTO"];
                };
            };
            /** @description Moneda no encontrada. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LanguagesController_findAll: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista de idiomas activos. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LanguageResponseDTO"][];
                };
            };
        };
    };
    LanguagesController_findOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID del idioma */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Detalle del idioma. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LanguageResponseDTO"];
                };
            };
            /** @description Idioma no encontrado. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LegalConsentsController_getPending: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LegalDocumentVersionResponseDTO"][];
                };
            };
        };
    };
    LegalConsentsController_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la versión del documento legal a aceptar */
                versionReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserConsentResponseDTO"];
                };
            };
            /** @description Versión inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya aceptada por este usuario. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LegalConsentsController_getMyDataConsents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DataConsentsHistoryResponseDTO"];
                };
            };
        };
    };
    LegalConsentsController_revokeContentConsent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del contenido cuyo consentimiento de uso se revoca */
                contentReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revocado. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Sin consentimiento vigente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description LEGAL_HOLD_ACTIVE — retención legal obligatoria. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminLegalConsentsController_getDocumentVersions: {
        parameters: {
            query?: {
                documentType?: "TERMS_OF_SERVICE" | "PRIVACY_POLICY" | "DATA_PROCESSING_CONSENT" | "IMAGE_USAGE_CONSENT" | "SERVICE_CONTRACT_TERMS" | "USER_CONTENT_LIABILITY_DISCLAIMER";
                /** @description Filtrar por país (id interno) */
                countryId?: number;
                /** @description Filtrar por versiones activas/inactivas */
                isActive?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LegalDocumentVersionResponseDTO"][];
                };
            };
        };
    };
    AdminLegalConsentsController_createDocumentVersion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateLegalDocumentVersionRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LegalDocumentVersionResponseDTO"];
                };
            };
        };
    };
    AdminLegalConsentsController_updateDocumentVersion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la versión */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateLegalDocumentVersionRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LegalDocumentVersionResponseDTO"];
                };
            };
            /** @description Versión inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminLegalConsentsController_getRetentionPolicies: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RetentionPolicyResponseDTO"][];
                };
            };
        };
    };
    AdminLegalConsentsController_upsertRetentionPolicy: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertRetentionPolicyRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RetentionPolicyResponseDTO"];
                };
            };
        };
    };
    AdminLegalConsentsController_getConsentsAudit: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                documentType?: "TERMS_OF_SERVICE" | "PRIVACY_POLICY" | "DATA_PROCESSING_CONSENT" | "IMAGE_USAGE_CONSENT" | "SERVICE_CONTRACT_TERMS" | "USER_CONTENT_LIABILITY_DISCLAIMER";
                /** @description Filtrar por país (id interno) */
                countryId?: number;
                /** @description Filtrar por usuario (referenceId) */
                userReferenceId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LegalConsentsAuditListResponseDTO"];
                };
            };
        };
    };
    AdminLegalConsentsController_getContentConsentGrantsAudit: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                contentType?: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
                usageScope?: "APP_INTERNAL_ONLY" | "PUBLIC_PROFILE_DISPLAY" | "MARKETING";
                /** @description true = vigente (sin revocar), false = revocado */
                revoked?: boolean;
                /** @description Filtrar por quien lo subió (referenceId) */
                uploaderReferenceId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentConsentGrantsAuditListResponseDTO"];
                };
            };
        };
    };
    PublicLegalDocumentsController_getCurrent: {
        parameters: {
            query: {
                type: "PRIVACY_POLICY" | "TERMS_OF_SERVICE";
                /** @description País ISO 3166-1 alfa-2, ej. PY */
                country?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicLegalDocumentResponseDTO"];
                };
            };
            /** @description Tipo o país inválido. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Cliente no identificado. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No hay versión vigente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AiDisclosuresController_declare: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeclareAiDisclosureRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiDisclosureResponseDTO"];
                };
            };
            /** @description entityType no admite autodeclaración. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No sos el dueño del contenido. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Contenido inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AiDisclosuresController_getByEntity: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entityType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
                /** @description referenceId (UUID) del contenido referenciado */
                entityReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiDisclosureResponseDTO"];
                };
            };
        };
    };
    AiDisclosuresController_retract: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entityType: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
                /** @description referenceId (UUID) del contenido referenciado */
                entityReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Retirada. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No sos el dueño de la declaración. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Sin declaración vigente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminAiDisclosuresController_getAll: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                entityType?: "SERVICE_DESCRIPTION" | "BUDGET_OPTION" | "PROGRESS_NOTE" | "PROFESSIONAL_DESCRIPTION" | "IMAGE" | "OTHER";
                source?: "PLATFORM_AI" | "USER_DECLARED_AI";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiDisclosuresAdminListResponseDTO"];
                };
            };
        };
    };
    ServiceProgressController_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceProgressListResponseDTO"];
                };
            };
            /** @description Sin permiso para ver esta bitácora. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServiceProgressController_createEntry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateServiceProgressEntryRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceProgressEntryResponseDTO"];
                };
            };
            /** @description Falta nota/foto obligatoria, o excede el máximo de fotos. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No sos el profesional asignado. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Servicio inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El servicio no está ACCEPTED/IN_PROGRESS. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ServiceProgressController_deleteEntry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del servicio */
                id: string;
                /** @description referenceId (UUID) de la entrada de bitácora */
                entryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Eliminada. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No sos el autor de la entrada. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Entrada inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Venció la ventana de corrección. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalDocumentTypesController_list: {
        parameters: {
            query?: {
                /** @description Filtrar por país — hoy siempre devuelve solo catálogo global (countryId null) */
                countryId?: number;
                /** @description Filtrar por categoría de servicio del profesional */
                professionalCategoryId?: number;
                category?: "BACKGROUND_CHECK" | "QUALIFICATION" | "PORTFOLIO";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentTypesListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalDocumentTypesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProfessionalDocumentTypeRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentTypeResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalDocumentTypesController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del tipo de documento */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfessionalDocumentTypeRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentTypeResponseDTO"];
                };
            };
            /** @description Tipo inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalDocumentsController_myDocuments: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyDocumentsListResponseDTO"];
                };
            };
        };
    };
    ProfessionalDocumentsController_upload: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["CreateProfessionalDocumentRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentResponseDTO"];
                };
            };
            /** @description Falta consentimiento vigente (CONSENT_REQUIRED). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El tipo de documento no existe o no aplica a tu categoría. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalDocumentsController_publicDocuments: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del profesional */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalDocumentsController_queue: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
                category?: "BACKGROUND_CHECK" | "QUALIFICATION" | "PORTFOLIO";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminProfessionalDocumentsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalDocumentsController_byProfessional: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del profesional */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalDocumentsController_review: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del documento cargado */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewProfessionalDocumentRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfessionalDocumentResponseDTO"];
                };
            };
            /** @description Documento inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El documento ya fue revisado. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalPortfolioController_myPortfolio: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortfolioItemsListResponseDTO"];
                };
            };
        };
    };
    ProfessionalPortfolioController_upload: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePortfolioItemRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortfolioItemResponseDTO"];
                };
            };
        };
    };
    ProfessionalPortfolioController_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la foto de portafolio */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProfessionalPortfolioController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la foto de portafolio */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePortfolioItemRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortfolioItemResponseDTO"];
                };
            };
        };
    };
    ProfessionalPortfolioController_publicPortfolio: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del profesional */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortfolioItemsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalPortfolioController_queue: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "PENDING" | "APPROVED" | "REJECTED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminPortfolioItemsListResponseDTO"];
                };
            };
        };
    };
    AdminProfessionalPortfolioController_review: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la foto de portafolio */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewPortfolioItemRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortfolioItemResponseDTO"];
                };
            };
        };
    };
    MaterialCatalogController_list: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Filtrar por categoría de servicio */
                categoryId?: number;
                /** @description Filtrar por país (id interno) */
                countryId?: number;
                qualityTier?: "BASIC" | "STANDARD" | "PREMIUM";
                /** @description Omitir = todos (activos e inactivos) */
                isActive?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaterialCatalogListResponseDTO"];
                };
            };
        };
    };
    AdminMaterialCatalogController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMaterialCatalogItemRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaterialCatalogItemResponseDTO"];
                };
            };
        };
    };
    AdminMaterialCatalogController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del ítem de catálogo */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMaterialCatalogItemRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaterialCatalogItemResponseDTO"];
                };
            };
            /** @description Ítem inexistente. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    BudgetsController_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description ID UUID de la solicitud */
                requestId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionsListResponseDTO"];
                };
            };
        };
    };
    BudgetsController_replace: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description ID UUID de la solicitud */
                requestId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceBudgetOptionsRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionsListResponseDTO"];
                };
            };
            /** @description Máximo de opciones excedido o ítem de catálogo inexistente. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No es el autor de la propuesta. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    BudgetsController_select: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description ID UUID de la solicitud */
                requestId: string;
                /** @description referenceId (UUID) de la opción elegida */
                optionReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SelectBudgetItemsRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionResponseDTO"];
                };
            };
            /** @description Selección inválida (BUDGET_SELECTION_UNKNOWN_ITEM, BUDGET_SELECTION_MISSING_ALTERNATIVE, BUDGET_SELECTION_MULTIPLE_ALTERNATIVES). */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El servicio ya no acepta propuestas. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdditionalBudgetsController_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionsListResponseDTO"];
                };
            };
        };
    };
    AdditionalBudgetsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BudgetOptionInputDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionResponseDTO"];
                };
            };
            /** @description No es el profesional asignado. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Estado del servicio no admite adicionales (ADDITIONAL_BUDGET_NOT_ALLOWED). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdditionalBudgetsController_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description referenceId (UUID) del presupuesto adicional */
                budgetReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SelectBudgetItemsRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionResponseDTO"];
                };
            };
            /** @description Selección inválida. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No es el cliente dueño. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya respondido (ADDITIONAL_BUDGET_NOT_PENDING). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdditionalBudgetsController_reject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del servicio */
                id: string;
                /** @description referenceId (UUID) del presupuesto adicional */
                budgetReferenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetOptionResponseDTO"];
                };
            };
            /** @description No es el cliente dueño. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya respondido. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ContractsController_getMine: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyContractsListResponseDTO"];
                };
            };
        };
    };
    ContractsController_getOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del contrato */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContractResponseDTO"];
                };
            };
        };
    };
    ContractsController_sign: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del contrato */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignContractRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContractResponseDTO"];
                };
            };
            /** @description Firma duplicada o fuera de turno. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ContractsController_getPdf: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del contrato */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContractPdfResponseDTO"];
                };
            };
            /** @description El contrato todavía no está firmado por ambos. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    BudgetOptionContractController_generate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la opción de presupuesto elegida */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContractResponseDTO"];
                };
            };
            /** @description La opción todavía no fue seleccionada. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No es el cliente dueño del servicio. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminContractsController_list: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "DRAFT" | "PENDING_CLIENT_SIGNATURE" | "PENDING_PROFESSIONAL_SIGNATURE" | "SIGNED" | "CANCELLED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContractsAuditListResponseDTO"];
                };
            };
        };
    };
    TipConfigController_getConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipConfigResponseDTO"];
                };
            };
        };
    };
    PaymentTipController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipResponseDTO"];
                };
            };
            /** @description Pago no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentTipController_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTipRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipResponseDTO"];
                };
            };
            /** @description Pago no elegible o ya tiene propina */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No sos el cliente dueño del pago */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Pago no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminAuditLogController_list: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                /** @description Tabla auditada (match exacto) */
                tableName?: string;
                /** @description Id del registro auditado (match exacto) */
                recordId?: string;
                /** @description Quién hizo el cambio (match exacto) */
                changedBy?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuditLogsListResponseDTO"];
                };
            };
        };
    };
    AccountDeletionController_requestDeletion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionRequestResponseDTO"];
                };
            };
        };
    };
    AccountDeletionController_cancelDeletion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionCancelResponseDTO"];
                };
            };
        };
    };
    PaymentDisputesController_listForPayment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputesListResponseDTO"];
                };
            };
        };
    };
    PaymentDisputesController_openDispute: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateDisputeRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputeResponseDTO"];
                };
            };
            /** @description No es cliente ni profesional del pago. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya existe una disputa abierta sobre este pago. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentDisputesController_withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la disputa */
                referenceId: string;
                /** @description ID UUID del pago */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputeResponseDTO"];
                };
            };
            /** @description Ya fue tomada o resuelta. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminDisputesController_listQueue: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED" | "WITHDRAWN";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputesQueueResponseDTO"];
                };
            };
        };
    };
    AdminDisputesController_claim: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la disputa */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputeResponseDTO"];
                };
            };
            /** @description Otro staff ya la tomó. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminDisputesController_resolve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la disputa */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveDisputeRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DisputeResponseDTO"];
                };
            };
            /** @description refundAmount faltante para una resolución que reembolsa. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description La disputa ya no es adjudicable. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RefundRequestsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) del pago */
                paymentReferenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRefundRequestDTO"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefundRequestResponseDTO"];
                };
            };
            /** @description Pago no reembolsable o monto mayor al saldo. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No existe o no es del usuario. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description El pago ya tiene una solicitud pendiente. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RefundRequestsController_listMine: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
                /** @description referenceId del pago */
                paymentReferenceId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefundRequestsListResponseDTO"];
                };
            };
        };
    };
    RefundRequestsController_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la solicitud */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefundRequestResponseDTO"];
                };
            };
            /** @description No existe o no es del usuario. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya no está pendiente o se está procesando. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRefundRequestsController_list: {
        parameters: {
            query?: {
                /** @description Pagina para paginación de resultados (opcional, por defecto 1) */
                page?: number;
                /** @description Tamaño de página (opcional, por defecto 10, máximo 100) */
                pageSize?: number;
                /** @description Campo por el cual ordenar los resultados (opcional, por defecto "fechaHora") y orden ascendente o descendente (opcional, por defecto "DESC"), separados por : */
                orderBy?: string;
                /** @description Fecha de rango de inicio de consulta */
                startDate?: string;
                /** @description Fecha de rango de fin de consulta */
                endDate?: string;
                /** @description Código/s de sucursal/es especifica hasta 10 */
                branches?: string;
                status?: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
                /** @description referenceId del pago */
                paymentReferenceId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminRefundRequestsListResponseDTO"];
                };
            };
        };
    };
    AdminRefundRequestsController_getOne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la solicitud */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminRefundRequestResponseDTO"];
                };
            };
            /** @description No existe. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRefundRequestsController_approve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la solicitud */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideRefundRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminRefundRequestResponseDTO"];
                };
            };
            /** @description El monto supera el saldo. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No existe. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya no está pendiente o se está procesando. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AdminRefundRequestsController_reject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description referenceId (UUID) de la solicitud */
                referenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideRefundRequestDTO"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminRefundRequestResponseDTO"];
                };
            };
            /** @description No existe. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ya no está pendiente o se está procesando. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentGatewayCallbackController_callback: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description dinelco | fake */
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { received: true } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
