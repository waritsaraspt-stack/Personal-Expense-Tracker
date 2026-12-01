<?php
declare(strict_types=1);

/**
 * Social Auth Helper for Google, Facebook, LINE
 */

function get_oauth_config(string $provider): array {
    $configFile = __DIR__ . '/../config/oauth.php';
    if (!file_exists($configFile)) {
        throw new Exception("ไม่พบไฟล์ config/oauth.php");
    }
    $config = require $configFile;
    if (empty($config[$provider])) {
        throw new Exception("ไม่พบการตั้งค่าสำหรับ Provider: {$provider}");
    }
    return $config[$provider];
}

/**
 * Handle user registration / login via Social Provider
 */
function handle_social_login(PDO $pdo, string $provider, string $providerUserId, string $name, ?string $email, ?string $avatar): array {
    // 1. Check if this social provider is already linked
    $stmt = $pdo->prepare("
        SELECT u.* FROM users u 
        INNER JOIN user_social_providers p ON p.user_id = u.user_id 
        WHERE p.provider = ? AND p.provider_user_id = ?
        LIMIT 1
    ");
    $stmt->execute([$provider, $providerUserId]);
    $existingUser = $stmt->fetch();

    if ($existingUser) {
        // Update avatar / name if needed
        if ($avatar && empty($existingUser['avatar'])) {
            $upd = $pdo->prepare("UPDATE users SET avatar = ? WHERE user_id = ?");
            $upd->execute([$avatar, $existingUser['user_id']]);
            $existingUser['avatar'] = $avatar;
        }
        return $existingUser;
    }

    // 2. Check if user with same email exists
    if (!empty($email)) {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        $existingEmailUser = $stmt->fetch();

        if ($existingEmailUser) {
            // Link new social provider to existing account
            $linkStmt = $pdo->prepare("INSERT INTO user_social_providers (user_id, provider, provider_user_id) VALUES (?, ?, ?)");
            $linkStmt->execute([$existingEmailUser['user_id'], $provider, $providerUserId]);
            
            if ($avatar && empty($existingEmailUser['avatar'])) {
                $upd = $pdo->prepare("UPDATE users SET avatar = ? WHERE user_id = ?");
                $upd->execute([$avatar, $existingEmailUser['user_id']]);
                $existingEmailUser['avatar'] = $avatar;
            }
            return $existingEmailUser;
        }
    }

    // 3. Create new user & link provider
    $insertUser = $pdo->prepare("INSERT INTO users (name, email, avatar) VALUES (?, ?, ?)");
    $insertUser->execute([$name, $email ?: null, $avatar ?: null]);
    $newUserId = (int)$pdo->lastInsertId();

    $linkStmt = $pdo->prepare("INSERT INTO user_social_providers (user_id, provider, provider_user_id) VALUES (?, ?, ?)");
    $linkStmt->execute([$newUserId, $provider, $providerUserId]);

    // Create default accounts for new user
    $pdo->exec("
        INSERT INTO accounts (user_id, account_name, account_type, color, icon) VALUES
        ({$newUserId}, 'กระเป๋าเงินหลัก (Main Wallet)', 'Cash', '#6366f1', 'bi-wallet2'),
        ({$newUserId}, 'บัญชีเงินฝาก/ออม (Savings)', 'Bank', '#10b981', 'bi-bank')
    ");

    return [
        'user_id' => $newUserId,
        'name'    => $name,
        'email'   => $email,
        'avatar'  => $avatar,
    ];
}
