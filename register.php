<?php
declare(strict_types=1);

require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

// Redirect if already logged in
if (is_logged_in()) {
    redirect('index.php');
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $passwordConfirm = $_POST['password_confirm'] ?? '';

    if (empty($name) || empty($email) || empty($password)) {
        $error = 'กรุณากรอกข้อมูลให้ครบทุกช่อง';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'รูปแบบอีเมลไม่ถูกต้อง';
    } elseif (strlen($password) < 6) {
        $error = 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร';
    } elseif ($password !== $passwordConfirm) {
        $error = 'รหัสผ่านยืนยันไม่ตรงกัน';
    } else {
        // Check if email already registered
        $stmt = $pdo->prepare("SELECT user_id FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            $error = 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบ';
        } else {
            // Hash password & insert user
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $insert = $pdo->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
            $insert->execute([$name, $email, $hash]);
            $newUserId = (int)$pdo->lastInsertId();

            // Create default accounts
            $pdo->exec("
                INSERT INTO accounts (user_id, account_name, account_type, color, icon) VALUES
                ({$newUserId}, 'กระเป๋าเงินหลัก (Main Wallet)', 'Cash', '#6366f1', 'bi-wallet2'),
                ({$newUserId}, 'บัญชีเงินฝาก/ออม (Savings)', 'Bank', '#10b981', 'bi-bank')
            ");

            login_user([
                'user_id' => $newUserId,
                'name'    => $name,
                'email'   => $email,
                'avatar'  => null,
            ]);

            flash('success', 'สมัครสมาชิกสำเร็จ ยินดีต้อนรับสู่ระบบ! กรุณาเลือกหรือสร้างบัญชีที่ต้องการใช้งาน');
            redirect('select_account.php');
        }
    }
}
?>
<!doctype html>
<html lang="th">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>สมัครสมาชิก | Personal Expense Tracker</title>
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Prompt:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Bootstrap 5 & Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link href="assets/css/style.css" rel="stylesheet">
    <style>
        .auth-wrapper {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem 1rem;
            background: radial-gradient(circle at 10% 10%, rgba(99, 102, 241, 0.08) 0%, transparent 40%),
                        radial-gradient(circle at 90% 90%, rgba(16, 185, 129, 0.08) 0%, transparent 40%),
                        var(--bg-page);
        }
        .auth-card {
            width: 100%;
            max-width: 460px;
            background: var(--surface);
            border: 1px solid var(--line);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            padding: 2.25rem;
        }
        .social-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            width: 100%;
            padding: 0.75rem 1rem;
            border-radius: var(--radius-md);
            font-weight: 600;
            font-size: 0.92rem;
            transition: var(--transition);
            text-decoration: none;
            border: 1px solid var(--line);
            color: var(--text-main);
            background: var(--surface);
        }
        .social-btn:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
        }
        .social-btn-google:hover {
            background: #f8fafc;
            border-color: #cbd5e1;
        }
        .social-btn-line {
            background: #06C755;
            border-color: #06C755;
            color: #ffffff;
        }
        .social-btn-line:hover {
            background: #05b34c;
            color: #ffffff;
        }
        .social-btn-fb {
            background: #1877F2;
            border-color: #1877F2;
            color: #ffffff;
        }
        .social-btn-fb:hover {
            background: #166fe5;
            color: #ffffff;
        }
        .divider {
            display: flex;
            align-items: center;
            text-align: center;
            margin: 1.5rem 0;
            color: var(--text-muted);
            font-size: 0.8rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .divider::before, .divider::after {
            content: '';
            flex: 1;
            border-bottom: 1px solid var(--line);
        }
        .divider::before { margin-right: .75em; }
        .divider::after { margin-left: .75em; }
    </style>
</head>
<body>

<div class="auth-wrapper">
    <div class="auth-card">
        <div class="text-center mb-4">
            <div class="brand-mark mx-auto mb-2" style="width: 50px; height: 50px; font-size: 1.5rem;">
                <i class="bi bi-wallet2"></i>
            </div>
            <h2 class="fw-bold text-main m-0" style="font-size: 1.45rem;">สร้างบัญชีผู้ใช้ใหม่</h2>
            <p class="text-muted small mt-1">เริ่มต้นวางแผนการเงินและควบคุมค่าใช้จ่ายของคุณ</p>
        </div>

        <?php if ($error): ?>
            <div class="alert alert-custom alert-custom-danger mb-3 p-2">
                <i class="bi bi-exclamation-triangle me-1"></i> <?= e($error) ?>
            </div>
        <?php endif; ?>

        <!-- Quick Social Registration -->
        <div class="d-flex flex-column gap-2 mb-3">
            <a href="auth/redirect.php?provider=google" class="social-btn social-btn-google">
                <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>สมัครด่วนด้วย Google</span>
            </a>

            <a href="auth/redirect.php?provider=line" class="social-btn social-btn-line">
                <i class="bi bi-chat-fill" style="font-size: 1.1rem;"></i>
                <span>สมัครด่วนด้วย LINE</span>
            </a>

            <a href="auth/redirect.php?provider=facebook" class="social-btn social-btn-fb">
                <i class="bi bi-facebook" style="font-size: 1.1rem;"></i>
                <span>สมัครด่วนด้วย Facebook</span>
            </a>
        </div>

        <div class="divider">หรือสมัครด้วยอีเมล</div>

        <form method="POST" action="register.php" class="d-flex flex-column gap-3">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

            <div>
                <label class="form-label fw-semibold small text-muted">ชื่อ-นามสกุล หรือชื่อเรียก</label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-person text-muted"></i></span>
                    <input type="text" name="name" class="form-control border-start-0" placeholder="สมชาย ใจดี" required value="<?= e($_POST['name'] ?? '') ?>">
                </div>
            </div>

            <div>
                <label class="form-label fw-semibold small text-muted">อีเมล (Email)</label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-envelope text-muted"></i></span>
                    <input type="email" name="email" class="form-control border-start-0" placeholder="name@example.com" required value="<?= e($_POST['email'] ?? '') ?>">
                </div>
            </div>

            <div>
                <label class="form-label fw-semibold small text-muted">รหัสผ่าน (Password)</label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-lock text-muted"></i></span>
                    <input type="password" name="password" class="form-control border-start-0" placeholder="อย่างน้อย 6 ตัวอักษร" required minlength="6">
                </div>
            </div>

            <div>
                <label class="form-label fw-semibold small text-muted">ยืนยันรหัสผ่าน (Confirm Password)</label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-shield-check text-muted"></i></span>
                    <input type="password" name="password_confirm" class="form-control border-start-0" placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง" required minlength="6">
                </div>
            </div>

            <button type="submit" class="btn btn-primary-custom w-100 py-2 mt-2">
                <i class="bi bi-person-plus-fill me-1"></i> ยืนยันการสมัครสมาชิก
            </button>
        </form>

        <div class="text-center mt-4 pt-2 border-top">
            <span class="text-muted small">มีบัญชีผู้ใช้งานอยู่แล้ว?</span>
            <a href="login.php" class="fw-bold text-primary ms-1 small">เข้าสู่ระบบ</a>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
