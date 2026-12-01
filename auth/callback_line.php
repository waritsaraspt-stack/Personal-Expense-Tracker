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

    $config = get_oauth_config('line');

    // 1. Exchange Code for Access Token
    $tokenUrl = 'https://api.line.me/oauth2/v2.1/token';
    $postData = [
        'grant_type'    => 'authorization_code',
        'code'          => $code,
        'redirect_uri'  => $config['redirect_uri'],
        'client_id'     => $config['channel_id'],
        'client_secret' => $config['channel_secret'],
    ];

    $ch = curl_init($tokenUrl);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postData));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/x-www-form-urlencoded']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $tokenResult = json_decode($response, true);
    if ($httpCode !== 200 || empty($tokenResult['access_token'])) {
        throw new Exception('ไม่สามารถขอ Access Token จาก LINE ได้: ' . ($tokenResult['error_description'] ?? $response));
    }

    $accessToken = $tokenResult['access_token'];

    // 2. Fetch User Profile
    $profileUrl = 'https://api.line.me/v2/profile';
    $ch = curl_init($profileUrl);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Authorization: Bearer ' . $accessToken]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $profileResponse = curl_exec($ch);
    curl_close($ch);

    $profileData = json_decode($profileResponse, true);
    if (empty($profileData['userId'])) {
        throw new Exception('ไม่สามารถดึงข้อมูลโปรไฟล์ LINE ได้');
    }

    $lineUserId = (string)$profileData['userId'];
    $name       = $profileData['displayName'] ?? 'LINE User';
    $avatar     = $profileData['pictureUrl'] ?? null;
    $email      = null;

    // Optional: Decode id_token for email if granted
    if (!empty($tokenResult['id_token'])) {
        $jwtParts = explode('.', $tokenResult['id_token']);
        if (isset($jwtParts[1])) {
            $payload = json_decode(base64_decode(strtr($jwtParts[1], '-_', '+/')), true);
            if (!empty($payload['email'])) {
                $email = $payload['email'];
            }
        }
    }

    // 3. Register or Login
    $user = handle_social_login($pdo, 'line', $lineUserId, $name, $email, $avatar);
    login_user($user);

    flash('success', "ยินดีต้อนรับคุณ {$user['name']} เข้าสู่ระบบผ่าน LINE สำเร็จ!");
    redirect('../index.php');

} catch (Exception $e) {
    flash('error', 'เข้าสู่ระบบด้วย LINE ไม่สำเร็จ: ' . $e->getMessage());
    redirect('../login.php');
}
