<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $userId = get_current_user_id();
    $name = trim((string)($_POST['account_name'] ?? ''));
    $type = trim((string)($_POST['account_type'] ?? 'Cash'));
    $color = trim((string)($_POST['color'] ?? '#6366f1'));
    $icon = trim((string)($_POST['icon'] ?? 'bi-wallet2'));
    $returnUrl = trim((string)($_POST['return_url'] ?? 'select_account.php'));

    if ($name === '') {
        flash('error', 'กรุณาระบุชื่อกระเป๋าเงิน / บัญชี');
        redirect($returnUrl);
    }

    if (!in_array($type, ['Cash', 'Bank', 'E-Wallet', 'Savings', 'Credit Card'], true)) {
        $type = 'Cash';
    }

    $stmt = $pdo->prepare("INSERT INTO accounts (user_id, account_name, account_type, color, icon) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$userId, $name, $type, $color, $icon]);
    $newId = (int)$pdo->lastInsertId();

    // Auto switch to newly created account
    $_SESSION['active_account_id'] = $newId;
    flash('success', "เพิ่มบัญชี \"{$name}\" สำเร็จ และเลือกใช้งานเรียบร้อยแล้ว");
    redirect($returnUrl === 'select_account.php' ? 'index.php' : $returnUrl);
}

redirect('index.php');
