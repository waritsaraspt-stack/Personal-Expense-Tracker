<?php
declare(strict_types=1);

require __DIR__ . '/../config/database.php';
require __DIR__ . '/../includes/functions.php';
require __DIR__ . '/../includes/auth_social.php';

try {
    $code = $_GET['code'] ?? '';
    $state = $_GET['state'] ?? '';

    if (empty($code) || empty($state) || $state !== ($_SESSION['oauth_state'] ?? '')) {
        throw new Exception('การตรวจสอบ State หรือ Code ล้มเหลว กรุณาลองใหม่อีกครั้ง');
    }
    unset($_SESSION['oauth_state']);

    $config = get_oauth_config('google');

    // 1. Exchange Code for Access Token
    $tokenUrl = 'https://oauth2.googleapis.com/token';
    $postData = [
        'code'          => $code,
        'client_id'     => $config['client_id'],
        'client_secret' => $config['client_secret'],
        'redirect_uri'  => $config['redirect_uri'],
        'grant_type'    => 'authorization_code',
    ];

    $ch = curl_init($tokenUrl);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postData));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $tokenResult = json_decode($response, true);
    if ($httpCode !== 200 || empty($tokenResult['access_token'])) {
        throw new Exception('ไม่สามารถขอ Access Token จาก Google ได้: ' . ($tokenResult['error_description'] ?? $response));
    }

    $accessToken = $tokenResult['access_token'];

    // 2. Fetch User Profile Info
    $userInfoUrl = 'https://www.googleapis.com/oauth2/v3/userinfo';
    $ch = curl_init($userInfoUrl);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Authorization: Bearer ' . $accessToken]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $userResponse = curl_exec($ch);
    curl_close($ch);

    $userData = json_decode($userResponse, true);
    if (empty($userData['sub'])) {
        throw new Exception('ไม่สามารถดึงข้อมูลโปรไฟล์จาก Google ได้');
    }

    $googleSub   = (string)$userData['sub'];
    $name        = $userData['name'] ?? 'Google User';
    $email       = $userData['email'] ?? null;
    $avatar      = $userData['picture'] ?? null;

    // 3. Register or Login
    $user = handle_social_login($pdo, 'google', $googleSub, $name, $email, $avatar);
    login_user($user);

    flash('success', "ยินดีต้อนรับคุณ {$user['name']} เข้าสู่ระบบผ่าน Google สำเร็จ!");
    redirect('../index.php');

} catch (Exception $e) {
    flash('error', 'เข้าสู่ระบบด้วย Google ไม่สำเร็จ: ' . $e->getMessage());
    redirect('../login.php');
}
