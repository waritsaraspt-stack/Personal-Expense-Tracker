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

    $config = get_oauth_config('facebook');

    // 1. Exchange Code for Access Token
    $tokenUrl = 'https://graph.facebook.com/v19.0/oauth/access_token?' . http_build_query([
        'client_id'     => $config['app_id'],
        'client_secret' => $config['app_secret'],
        'redirect_uri'  => $config['redirect_uri'],
        'code'          => $code,
    ]);

    $ch = curl_init($tokenUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $tokenResult = json_decode($response, true);
    if ($httpCode !== 200 || empty($tokenResult['access_token'])) {
        throw new Exception('ไม่สามารถขอ Access Token จาก Facebook ได้');
    }

    $accessToken = $tokenResult['access_token'];

    // 2. Fetch User Profile
    $graphUrl = 'https://graph.facebook.com/v19.0/me?' . http_build_query([
        'fields'       => 'id,name,email,picture.type(large)',
        'access_token' => $accessToken,
    ]);

    $ch = curl_init($graphUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $userResponse = curl_exec($ch);
    curl_close($ch);

    $userData = json_decode($userResponse, true);
    if (empty($userData['id'])) {
        throw new Exception('ไม่สามารถดึงข้อมูลโปรไฟล์ Facebook ได้');
    }

    $fbId   = (string)$userData['id'];
    $name   = $userData['name'] ?? 'Facebook User';
    $email  = $userData['email'] ?? null;
    $avatar = $userData['picture']['data']['url'] ?? null;

    // 3. Register or Login
    $user = handle_social_login($pdo, 'facebook', $fbId, $name, $email, $avatar);
    login_user($user);

    flash('success', "ยินดีต้อนรับคุณ {$user['name']} เข้าสู่ระบบผ่าน Facebook สำเร็จ!");
    redirect('../index.php');

} catch (Exception $e) {
    flash('error', 'เข้าสู่ระบบด้วย Facebook ไม่สำเร็จ: ' . $e->getMessage());
    redirect('../login.php');
}
