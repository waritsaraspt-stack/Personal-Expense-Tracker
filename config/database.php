<?php
declare(strict_types=1);

$host = 'localhost';
$db   = 'expense_tracker';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host={$host};dbname={$db};charset={$charset}";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);

    // Auto-migration for Multi-Account support
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS accounts (
            account_id INT AUTO_INCREMENT PRIMARY KEY,
            account_name VARCHAR(100) NOT NULL,
            account_type ENUM('Cash', 'Bank', 'E-Wallet', 'Savings', 'Credit Card') NOT NULL DEFAULT 'Cash',
            color VARCHAR(30) NOT NULL DEFAULT '#6366f1',
            icon VARCHAR(50) NOT NULL DEFAULT 'bi-wallet2',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // Auto-migration for Users & Authentication
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NULL,
            password_hash VARCHAR(255) NULL,
            avatar VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS user_social_providers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            provider ENUM('google', 'facebook', 'line') NOT NULL,
            provider_user_id VARCHAR(100) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY unique_provider_user (provider, provider_user_id),
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // Insert Default Account if none exists
    $accCount = (int)$pdo->query("SELECT COUNT(*) FROM accounts")->fetchColumn();
    if ($accCount === 0) {
        $pdo->exec("
            INSERT INTO accounts (account_id, account_name, account_type, color, icon) VALUES
            (1, 'กระเป๋าเงินหลัก (Main Wallet)', 'Cash', '#6366f1', 'bi-wallet2'),
            (2, 'บัญชีเงินฝาก/ออม (Savings)', 'Bank', '#10b981', 'bi-bank'),
            (3, 'งานเสริม/ฟรีแลนซ์ (Freelance)', 'E-Wallet', '#f59e0b', 'bi-briefcase-fill')
        ");
    }

    // Ensure account_id column exists in transactions
    $colCheck = $pdo->query("SHOW COLUMNS FROM transactions LIKE 'account_id'")->fetch();
    if (!$colCheck) {
        $pdo->exec("ALTER TABLE transactions ADD COLUMN account_id INT NULL DEFAULT 1 AFTER category_id");
        $pdo->exec("UPDATE transactions SET account_id = 1 WHERE account_id IS NULL");
    }

    // Ensure user_id column exists in transactions, categories, and accounts
    $checkUserTx = $pdo->query("SHOW COLUMNS FROM transactions LIKE 'user_id'")->fetch();
    if (!$checkUserTx) {
        $pdo->exec("ALTER TABLE transactions ADD COLUMN user_id INT NULL DEFAULT 1 AFTER transaction_id");
    }

    $checkUserCat = $pdo->query("SHOW COLUMNS FROM categories LIKE 'user_id'")->fetch();
    if (!$checkUserCat) {
        $pdo->exec("ALTER TABLE categories ADD COLUMN user_id INT NULL DEFAULT 1 AFTER category_id");
    }

    $checkUserAcc = $pdo->query("SHOW COLUMNS FROM accounts LIKE 'user_id'")->fetch();
    if (!$checkUserAcc) {
        $pdo->exec("ALTER TABLE accounts ADD COLUMN user_id INT NULL DEFAULT 1 AFTER account_id");
    }
} catch (PDOException $e) {
    http_response_code(500);
    exit('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจสอบ MySQL และ config/database.php: ' . $e->getMessage());
}

