<?php
$pageTitle = $pageTitle ?? 'Expense Tracker';
$activePage = $activePage ?? 'dashboard';

// Multi-Account Data
$allAccounts = get_all_accounts_with_balance($pdo);
$activeAccId = get_active_account_id($pdo);
$activeAccountObj = null;
if ($activeAccId !== null) {
    foreach ($allAccounts as $a) {
        if ((int)$a['account_id'] === $activeAccId) {
            $activeAccountObj = $a;
            break;
        }
    }
}
?>
<!doctype html>
<html lang="th">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($pageTitle) ?> | Personal Expense Tracker</title>
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Prompt:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Bootstrap 5 & Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <!-- Custom Modern Styles -->
    <link href="assets/css/style.css" rel="stylesheet">
</head>
<body>
<div class="app-shell">
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
    <aside class="sidebar" id="sidebar">
        <div class="brand">
            <div class="brand-mark">
                <i class="bi bi-wallet2"></i>
            </div>
            <div class="brand-text">
                <div class="brand-title">Expense<span class="brand-dot">.</span></div>
                <div class="brand-subtitle">DAILY FINANCE TRACKER</div>
            </div>
        </div>

        <div class="nav-section-title">เมนูหลัก</div>
        <nav class="side-nav">
            <a class="nav-link <?= $activePage === 'dashboard' ? 'active' : '' ?>" href="index.php">
                <div class="nav-icon-box"><i class="bi bi-grid-1x2-fill"></i></div>
                <span>Dashboard</span>
            </a>
            <a class="nav-link <?= $activePage === 'transactions' ? 'active' : '' ?>" href="transactions.php">
                <div class="nav-icon-box"><i class="bi bi-receipt-cutoff"></i></div>
                <span>รายการทั้งหมด</span>
            </a>
            <a class="nav-link <?= $activePage === 'create' ? 'active' : '' ?>" href="create.php">
                <div class="nav-icon-box"><i class="bi bi-plus-circle-fill"></i></div>
                <span>บันทึกรายการ</span>
                <span class="nav-badge">ใหม่</span>
            </a>
            <a class="nav-link <?= $activePage === 'categories' ? 'active' : '' ?>" href="categories.php">
                <div class="nav-icon-box"><i class="bi bi-tags-fill"></i></div>
                <span>หมวดหมู่</span>
            </a>
            <a class="nav-link <?= $activePage === 'accounts' ? 'active' : '' ?>" href="accounts.php">
                <div class="nav-icon-box"><i class="bi bi-wallet2"></i></div>
                <span>จัดการบัญชี</span>
            </a>
            <a class="nav-link" href="select_account.php">
                <div class="nav-icon-box"><i class="bi bi-arrow-repeat"></i></div>
                <span>สลับ/เลือกบัญชี</span>
            </a>
        </nav>

        <div class="sidebar-footer">
            <button type="button" class="mini-profile w-100 text-start border-0 bg-transparent p-0" id="btnSidebarAccountToggle" title="คลิกเพื่อสลับกระเป๋าเงิน">
                <div class="avatar-circle" style="background: <?= $activeAccountObj ? e($activeAccountObj['color']) : 'linear-gradient(135deg, #4f46e5, #06b6d4)' ?>; color: #fff;">
                    <i class="bi <?= $activeAccountObj ? e($activeAccountObj['icon'] ?: 'bi-wallet2') : 'bi-grid-fill' ?>"></i>
                </div>
                <div class="profile-info flex-grow-1">
                    <span class="profile-name text-truncate d-block"><?= $activeAccountObj ? e($activeAccountObj['account_name']) : 'รวมทุกกระเป๋าเงิน' ?></span>
                    <span class="profile-role d-flex align-items-center gap-1">
                        <span><?= $activeAccountObj ? '฿' . money((float)$activeAccountObj['current_balance']) : 'ทุกบัญชี' ?></span>
                        <i class="bi bi-chevron-expand ms-auto"></i>
                    </span>
                </div>
            </button>
        </div>
    </aside>

    <main class="main-content">
        <header class="topbar">
            <div class="topbar-left">
                <button class="icon-btn d-lg-none" id="sidebarToggle" aria-label="เปิดเมนู">
                    <i class="bi bi-list"></i>
                </button>
                <div>
                    <div class="topbar-eyebrow"><i class="bi bi-calendar3 me-1"></i><?= date('l, d F Y') ?></div>
                    <h1 class="topbar-title"><?= e($pageTitle) ?></h1>
                </div>
            </div>
            <div class="topbar-actions">
                <!-- Hamburger Account Switcher Button -->
                <button type="button" class="btn-account-switcher" id="btnAccountSwitcher" title="เลือกกระเป๋าเงิน">
                    <div class="acc-switcher-dot" style="background-color: <?= $activeAccountObj ? e($activeAccountObj['color']) : '#6366f1' ?>;"></div>
                    <i class="bi bi-wallet2"></i>
                    <span class="acc-switcher-name"><?= $activeAccountObj ? e($activeAccountObj['account_name']) : 'กระเป๋าทั้งหมด' ?></span>
                    <i class="bi bi-chevron-down ms-1" style="font-size: 0.75rem;"></i>
                </button>

                <!-- Quick Action Modal Button -->
                <button type="button" class="btn btn-create-top" id="btnOpenTransactionModal">
                    <i class="bi bi-plus-lg"></i>
                    <span>บันทึกรายการ</span>
                </button>

                <!-- User Profile / Auth Status -->
                <?php if (is_logged_in()): ?>
                    <div class="dropdown">
                        <button class="btn btn-outline-secondary dropdown-toggle d-flex align-items-center gap-2 py-1 px-2 border rounded-pill bg-white shadow-sm" type="button" data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 0.85rem;">
                            <?php if (!empty($_SESSION['user_avatar'])): ?>
                                <img src="<?= e($_SESSION['user_avatar']) ?>" alt="Avatar" class="rounded-circle" style="width: 24px; height: 24px; object-fit: cover;">
                            <?php else: ?>
                                <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 24px; height: 24px; font-size: 0.75rem; font-weight: 700;">
                                    <?= mb_substr($_SESSION['user_name'] ?? 'U', 0, 1, 'UTF-8') ?>
                                </div>
                            <?php endif; ?>
                            <span class="d-none d-sm-inline fw-semibold text-truncate" style="max-width: 120px;"><?= e($_SESSION['user_name'] ?? 'ผู้ใช้งาน') ?></span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2" style="font-size: 0.88rem; border-radius: 12px;">
                            <li><h6 class="dropdown-header text-truncate" style="max-width: 200px;"><?= e($_SESSION['user_email'] ?: ($_SESSION['user_name'] ?? '')) ?></h6></li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                                <a class="dropdown-item text-danger d-flex align-items-center gap-2" href="logout.php">
                                    <i class="bi bi-box-arrow-right"></i> ออกจากระบบ
                                </a>
                            </li>
                        </ul>
                    </div>
                <?php else: ?>
                    <a href="login.php" class="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 rounded-pill px-3 py-1 fw-semibold">
                        <i class="bi bi-box-arrow-in-right"></i> เข้าสู่ระบบ
                    </a>
                <?php endif; ?>
            </div>
        </header>

        <div class="page-body">
            <?php if ($success = flash('success')): ?>
                <div class="alert alert-custom alert-custom-success alert-dismissible fade show" role="alert">
                    <div class="alert-icon"><i class="bi bi-check2-circle"></i></div>
                    <div class="alert-content">
                        <strong>สำเร็จ!</strong> <?= e($success) ?>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            <?php endif; ?>
            <?php if ($error = flash('error')): ?>
                <div class="alert alert-custom alert-custom-danger alert-dismissible fade show" role="alert">
                    <div class="alert-icon"><i class="bi bi-exclamation-octagon"></i></div>
                    <div class="alert-content">
                        <strong>เกิดข้อผิดพลาด!</strong> <?= e($error) ?>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            <?php endif; ?>
