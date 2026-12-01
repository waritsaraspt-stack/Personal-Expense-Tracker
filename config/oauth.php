<?php
declare(strict_types=1);

/**
 * Social Login & App Configuration
 * กรุณานำ Client ID และ Client Secret ที่ได้จาก Developer Console มาใส่ที่นี่
 */

// Base URL ของระบบ (ใช้สำหรับ OAuth Redirect URI)
// หากรันบน Port อื่น หรือโดเมนอื่นให้ปรับเปลี่ยนตามจริง
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
define('BASE_URL', $protocol . $host . '/webapp');

return [
    // 1. Google OAuth 2.0 (Google Cloud Console: https://console.cloud.google.com/)
    'google' => [
        'client_id'     => 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
        'client_secret' => 'YOUR_GOOGLE_CLIENT_SECRET',
        'redirect_uri'  => BASE_URL . '/auth/callback_google.php',
    ],

    // 2. Facebook Login (Meta for Developers: https://developers.facebook.com/)
    'facebook' => [
        'app_id'        => 'YOUR_FACEBOOK_APP_ID',
        'app_secret'    => 'YOUR_FACEBOOK_APP_SECRET',
        'redirect_uri'  => BASE_URL . '/auth/callback_facebook.php',
    ],

    // 3. LINE Login (LINE Developers Console: https://developers.line.biz/)
    'line' => [
        'channel_id'     => 'YOUR_LINE_CHANNEL_ID',
        'channel_secret' => 'YOUR_LINE_CHANNEL_SECRET',
        'redirect_uri'   => BASE_URL . '/auth/callback_line.php',
    ],
];
