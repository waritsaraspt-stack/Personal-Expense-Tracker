<?php
declare(strict_types=1);

require __DIR__ . '/../config/database.php';
require __DIR__ . '/../includes/functions.php';
require __DIR__ . '/../includes/auth_social.php';

$provider = $_GET['provider'] ?? '';

try {
    if (!in_array($provider, ['google', 'facebook', 'line'], true)) {
        throw new Exception('ไม่พบผู้ให้บริการ Login ที่ระบุ');
    }

    $config = get_oauth_config($provider);
    $_SESSION['oauth_state'] = bin2hex(random_bytes(16));

    if ($provider === 'google') {
        $params = [
            'client_id'     => $config['client_id'],
            'redirect_uri'  => $config['redirect_uri'],
            'response_type' => 'code',
            'scope'         => 'openid email profile',
            'state'         => $_SESSION['oauth_state'],
            'prompt'        => 'select_account',
        ];
        $authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query($params);
        header('Location: ' . $authUrl);
        exit;
    }

    if ($provider === 'facebook') {
        $params = [
            'client_id'     => $config['app_id'],
            'redirect_uri'  => $config['redirect_uri'],
            'state'         => $_SESSION['oauth_state'],
            'scope'         => 'email,public_profile',
            'response_type' => 'code',
        ];
        $authUrl = 'https://www.facebook.com/v19.0/dialog/oauth?' . http_build_query($params);
        header('Location: ' . $authUrl);
        exit;
    }

    if ($provider === 'line') {
        $params = [
            'response_type' => 'code',
            'client_id'     => $config['channel_id'],
            'redirect_uri'  => $config['redirect_uri'],
            'state'         => $_SESSION['oauth_state'],
            'scope'         => 'profile openid email',
        ];
        $authUrl = 'https://access.line.me/oauth2/v2.1/authorize?' . http_build_query($params);
        header('Location: ' . $authUrl);
        exit;
    }
} catch (Exception $e) {
    flash('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ: ' . $e->getMessage());
    redirect('../login.php');
}
