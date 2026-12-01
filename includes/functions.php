<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function e(?string $value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

function money(float $value): string {
    return number_format($value, 2);
}

function flash(string $key, ?string $message = null): ?string {
    if ($message !== null) {
        $_SESSION['flash'][$key] = $message;
        return null;
    }
    $msg = $_SESSION['flash'][$key] ?? null;
    unset($_SESSION['flash'][$key]);
    return $msg;
}

function csrf_token(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf(): void {
    $token = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        http_response_code(419);
        exit('CSRF token ไม่ถูกต้อง กรุณาลองใหม่');
    }
}

function redirect(string $url): never {
    header('Location: ' . $url);
    exit;
}

function valid_type(string $type): bool {
    return in_array($type, ['Income', 'Expense'], true);
}

function valid_payment_method(string $method): bool {
    return in_array($method, ['Cash', 'Bank Transfer', 'Credit Card', 'E-Wallet'], true);
}

function get_payment_icon(string $method): string {
    return match($method) {
        'Cash' => '<i class="bi bi-cash-stack text-success"></i>',
        'Bank Transfer' => '<i class="bi bi-bank text-primary"></i>',
        'Credit Card' => '<i class="bi bi-credit-card text-warning"></i>',
        'E-Wallet' => '<i class="bi bi-phone text-info"></i>',
        default => '<i class="bi bi-wallet2"></i>'
    };
}

function get_active_account_id(PDO $pdo): ?int {
    $userId = get_current_user_id();
    if (isset($_GET['switch_account'])) {
        $accId = (int)$_GET['switch_account'];
        if ($accId === 0) {
            $_SESSION['active_account_id'] = null; // All accounts
        } else {
            $stmt = $pdo->prepare("SELECT account_id FROM accounts WHERE account_id = ? AND (user_id = ? OR user_id IS NULL OR user_id = 1)");
            $stmt->execute([$accId, $userId]);
            if ($stmt->fetch()) {
                $_SESSION['active_account_id'] = $accId;
            }
        }
    }
    
    // Validate that current active_account_id still belongs to this user
    if (!empty($_SESSION['active_account_id'])) {
        $stmt = $pdo->prepare("SELECT account_id FROM accounts WHERE account_id = ? AND (user_id = ? OR user_id IS NULL OR user_id = 1)");
        $stmt->execute([$_SESSION['active_account_id'], $userId]);
        if (!$stmt->fetch()) {
            $_SESSION['active_account_id'] = null;
        }
    }
    
    return $_SESSION['active_account_id'] ?? null;
}

function require_active_account(PDO $pdo): int {
    require_login();
    $activeId = get_active_account_id($pdo);
    if ($activeId === null) {
        $userId = get_current_user_id();
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM accounts WHERE user_id = ? OR user_id IS NULL OR user_id = 1");
        $stmt->execute([$userId]);
        $count = (int)$stmt->fetchColumn();
        if ($count === 0) {
            flash('error', 'กรุณาสร้างบัญชี/กระเป๋าเงินก่อนเริ่มบันทึกรายการ');
        } else {
            flash('error', 'กรุณาเลือกบัญชี/กระเป๋าเงินที่ต้องการทำรายการก่อน');
        }
        redirect('select_account.php');
    }
    return $activeId;
}

function get_all_accounts_with_balance(PDO $pdo): array {
    $userId = get_current_user_id();
    $sql = "
        SELECT a.*, 
            COALESCE(SUM(CASE WHEN t.transaction_type = 'Income' THEN t.amount ELSE 0 END), 0) -
            COALESCE(SUM(CASE WHEN t.transaction_type = 'Expense' THEN t.amount ELSE 0 END), 0) AS current_balance,
            COUNT(t.transaction_id) AS transaction_count
        FROM accounts a
        LEFT JOIN transactions t ON t.account_id = a.account_id AND (t.user_id = ? OR t.user_id IS NULL)
        WHERE (a.user_id = ? OR a.user_id IS NULL OR a.user_id = 1)
        GROUP BY a.account_id
        ORDER BY a.account_id ASC
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$userId, $userId]);
    return $stmt->fetchAll();
}

/**
 * Authentication Helper Functions
 */
function is_logged_in(): bool {
    return !empty($_SESSION['user_id']);
}

function get_current_user_id(): int {
    return (int)($_SESSION['user_id'] ?? 1);
}

function get_current_user_data(PDO $pdo): ?array {
    if (!is_logged_in()) {
        return null;
    }
    $stmt = $pdo->prepare("SELECT user_id, name, email, avatar, created_at FROM users WHERE user_id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    return $stmt->fetch() ?: null;
}

function require_login(): void {
    if (!is_logged_in()) {
        $_SESSION['redirect_after_login'] = $_SERVER['REQUEST_URI'] ?? 'index.php';
        flash('error', 'กรุณาเข้าสู่ระบบก่อนเข้าใช้งาน');
        redirect('login.php');
    }
}

function login_user(array $user): void {
    $_SESSION['user_id'] = (int)$user['user_id'];
    $_SESSION['user_name'] = $user['name'];
    $_SESSION['user_email'] = $user['email'] ?? '';
    $_SESSION['user_avatar'] = $user['avatar'] ?? '';
}

function logout_user(): void {
    unset($_SESSION['user_id'], $_SESSION['user_name'], $_SESSION['user_email'], $_SESSION['user_avatar'], $_SESSION['active_account_id']);
    session_regenerate_id(true);
}



