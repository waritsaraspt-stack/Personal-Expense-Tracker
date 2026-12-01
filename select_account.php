<?php
declare(strict_types=1);

require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

require_login();
$userId = get_current_user_id();

// Handle Account Selection action
if (isset($_GET['select'])) {
    $selId = (int)$_GET['select'];
    $stmt = $pdo->prepare("SELECT account_id, account_name FROM accounts WHERE account_id = ? AND (user_id = ? OR user_id IS NULL OR user_id = 1)");
    $stmt->execute([$selId, $userId]);
    $acc = $stmt->fetch();
    if ($acc) {
        $_SESSION['active_account_id'] = (int)$acc['account_id'];
        flash('success', "เลือกบัญชี \"{$acc['account_name']}\" เรียบร้อยแล้ว พร้อมบันทึกรายการ!");
        redirect('index.php');
    }
}

// Fetch all accounts of the current user
$accounts = get_all_accounts_with_balance($pdo);
$userData = get_current_user_data($pdo);

$pageTitle = 'เลือกบัญชี / กระเป๋าเงิน';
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
    <link href="assets/css/style.css" rel="stylesheet">
    <style>
        .selector-screen {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1.5rem;
            background: radial-gradient(circle at 10% 10%, rgba(99, 102, 241, 0.08) 0%, transparent 50%),
                        radial-gradient(circle at 90% 90%, rgba(16, 185, 129, 0.08) 0%, transparent 50%),
                        var(--bg-page);
        }
        
        /* Mobile Screen Mockup Card */
        .mobile-card-mockup {
            width: 100%;
            max-width: 420px;
            background: #ffffff;
            border-radius: 36px;
            box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(226, 232, 240, 0.8);
            padding: 2rem 1.75rem;
            position: relative;
            overflow: hidden;
        }

        /* Top Header User Avatar & Menu */
        .mockup-topbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 2rem;
        }

        .avatar-pill {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 4px 12px 4px 4px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 50px;
            text-decoration: none;
            color: #0f172a;
            transition: var(--transition);
        }
        .avatar-pill:hover {
            background: #f1f5f9;
        }

        /* Oval / Capsule Account Buttons matching user sketch */
        .account-capsule-list {
            display: flex;
            flex-direction: column;
            gap: 1.25rem;
            margin: 1.75rem 0;
        }

        .account-capsule-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            min-height: 82px;
            padding: 1rem 1.75rem;
            border-radius: 60px; /* Oval shape from sketch */
            border: 2px solid #e2e8f0;
            background: #ffffff;
            text-decoration: none;
            color: var(--text-main);
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
        }

        .account-capsule-btn:hover {
            transform: translateY(-3px) scale(1.02);
            border-color: var(--capsule-color, #6366f1);
            box-shadow: 0 12px 24px -4px rgba(99, 102, 241, 0.18);
            background: #ffffff;
        }

        .account-capsule-btn.active {
            border-color: var(--capsule-color, #6366f1);
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(255, 255, 255, 0.9) 100%);
            box-shadow: 0 8px 20px -2px rgba(99, 102, 241, 0.15);
        }

        .capsule-content {
            display: flex;
            align-items: center;
            gap: 14px;
        }

        .capsule-icon {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.35rem;
            color: #ffffff;
            flex-shrink: 0;
        }

        .capsule-name {
            font-size: 1.15rem;
            font-weight: 700;
            color: #1e293b;
            letter-spacing: -0.01em;
        }

        .capsule-badge {
            font-size: 0.75rem;
            font-weight: 600;
            padding: 2px 8px;
            border-radius: 20px;
            background: #f1f5f9;
            color: #64748b;
        }

        .capsule-balance {
            text-align: right;
        }
        .balance-amount {
            font-size: 1.05rem;
            font-weight: 800;
            color: #0f172a;
        }

        .btn-add-oval {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            min-height: 60px;
            border-radius: 50px;
            border: 2px dashed #cbd5e1;
            background: transparent;
            color: #6366f1;
            font-weight: 700;
            font-size: 0.95rem;
            transition: var(--transition);
        }
        .btn-add-oval:hover {
            border-color: #6366f1;
            background: #f5f3ff;
            color: #4f46e5;
            transform: translateY(-2px);
        }

        .quick-tag {
            cursor: pointer;
            transition: var(--transition);
            border-radius: 20px;
            padding: 5px 12px;
            font-size: 0.82rem;
            font-weight: 600;
            background: #f1f5f9;
            color: #334155;
            border: 1px solid #e2e8f0;
        }
        .quick-tag:hover {
            background: #6366f1;
            color: #ffffff;
            border-color: #6366f1;
        }
    </style>
</head>
<body>

<div class="selector-screen">
    <div class="mobile-card-mockup">
        
        <!-- Mockup Topbar -->
        <div class="mockup-topbar">
            <div>
                <span class="badge bg-primary-subtle text-primary fw-semibold px-2 py-1 mb-1">
                    <i class="bi bi-person-check-fill me-1"></i> เข้าสู่ระบบแล้ว
                </span>
                <h4 class="fw-bold m-0 text-main" style="font-size: 1.35rem;">เลือกบัญชีใช้งาน</h4>
            </div>

            <div class="dropdown">
                <button class="avatar-pill border-0 shadow-none dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <?php if (!empty($userData['avatar'])): ?>
                        <img src="<?= e($userData['avatar']) ?>" alt="Avatar" class="rounded-circle" style="width: 32px; height: 32px; object-fit: cover;">
                    <?php else: ?>
                        <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px; font-weight: 700;">
                            <?= mb_substr($userData['name'] ?? 'U', 0, 1, 'UTF-8') ?>
                        </div>
                    <?php endif; ?>
                    <i class="bi bi-three-dots-vertical text-muted"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0" style="border-radius: 14px;">
                    <li><h6 class="dropdown-header"><?= e($userData['name'] ?? 'User') ?></h6></li>
                    <li><a class="dropdown-item" href="accounts.php"><i class="bi bi-gear me-2"></i> จัดการบัญชีทั้งหมด</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="logout.php"><i class="bi bi-box-arrow-right me-2"></i> ออกจากระบบ</a></li>
                </ul>
            </div>
        </div>

        <?php if ($success = flash('success')): ?>
            <div class="alert alert-custom alert-custom-success mb-3 p-2 font-sm">
                <i class="bi bi-check-circle me-1"></i> <?= e($success) ?>
            </div>
        <?php endif; ?>
        <?php if ($error = flash('error')): ?>
            <div class="alert alert-custom alert-custom-danger mb-3 p-2 font-sm">
                <i class="bi bi-exclamation-triangle me-1"></i> <?= e($error) ?>
            </div>
        <?php endif; ?>

        <p class="text-muted small mb-1">กรุณาเลือกหรือเพิ่มบัญชี/กระเป๋าเงิน (เช่น เงินเดือน, ร้านหมี่, แกป) ก่อนเริ่มบันทึกรายรับ-รายจ่าย:</p>

        <!-- Account Capsules List (Drawing Style: แกป, ร้านหมี่, เงินเดือน) -->
        <div class="account-capsule-list">
            <?php if (empty($accounts)): ?>
                <div class="text-center py-4 bg-light rounded-4 border border-dashed">
                    <i class="bi bi-wallet2 text-muted" style="font-size: 2.2rem;"></i>
                    <div class="fw-bold mt-2 text-dark">ยังไม่มีบัญชี / กระเป๋าเงิน</div>
                    <div class="text-muted small">กรุณากดปุ่มเพิ่มบัญชีด้านล่างเพื่อเริ่มต้น</div>
                </div>
            <?php else: ?>
                <?php foreach ($accounts as $acc): 
                    $isActive = ((int)$acc['account_id'] === (int)($_SESSION['active_account_id'] ?? 0));
                    $color = $acc['color'] ?: '#6366f1';
                ?>
                    <a href="select_account.php?select=<?= (int)$acc['account_id'] ?>" 
                       class="account-capsule-btn <?= $isActive ? 'active' : '' ?>" 
                       style="--capsule-color: <?= e($color) ?>;">
                        
                        <div class="capsule-content">
                            <div class="capsule-icon shadow-sm" style="background: <?= e($color) ?>;">
                                <i class="bi <?= e($acc['icon'] ?: 'bi-wallet2') ?>"></i>
                            </div>
                            <div>
                                <div class="capsule-name"><?= e($acc['account_name']) ?></div>
                                <span class="capsule-badge"><?= e($acc['account_type']) ?></span>
                            </div>
                        </div>

                        <div class="capsule-balance">
                            <div class="balance-amount">฿<?= money((float)$acc['current_balance']) ?></div>
                            <small class="text-muted" style="font-size: 0.72rem;">คลิกเพื่อเลือก <i class="bi bi-chevron-right"></i></small>
                        </div>
                    </a>
                <?php endforeach; ?>
            <?php endif; ?>

            <!-- Add New Account Button -->
            <button type="button" class="btn-add-oval" data-bs-toggle="modal" data-bs-target="#modalAddAccount">
                <i class="bi bi-plus-circle-fill" style="font-size: 1.25rem;"></i>
                <span>เพิ่มบัญชีใหม่ (เช่น เงินเดือน, ร้านค้า)</span>
            </button>
        </div>

        <div class="pt-2 border-top d-flex align-items-center justify-content-between">
            <a href="accounts.php" class="text-muted small fw-semibold text-decoration-none">
                <i class="bi bi-sliders me-1"></i> แก้ไข/จัดการบัญชี
            </a>
            <?php if (!empty($_SESSION['active_account_id'])): ?>
                <a href="index.php" class="text-primary small fw-bold text-decoration-none">
                    ข้ามไป Dashboard <i class="bi bi-arrow-right"></i>
                </a>
            <?php endif; ?>
        </div>

    </div>
</div>

<!-- Modal: เพิ่มบัญชีใหม่ด่วน -->
<div class="modal fade" id="modalAddAccount" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 24px;">
      <div class="modal-header border-bottom-0 pb-0">
        <h5 class="modal-title fw-bold text-main">
            <i class="bi bi-wallet2 text-primary me-2"></i>เพิ่มบัญชี / กระเป๋าเงินใหม่
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <form action="accounts_create.php" method="POST">
        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
        <input type="hidden" name="return_url" value="select_account.php">

        <div class="modal-body pt-3">
          
          <!-- Preset Chips Quick Selection -->
          <div class="mb-3">
            <label class="form-label text-muted small fw-semibold">ตัวอย่างแนะนำ (คลิกเพื่อเลือกด่วน):</label>
            <div class="d-flex flex-wrap gap-2">
                <span class="quick-tag" onclick="fillAccount('เงินเดือน (Salary)', 'Bank', '#3b82f6', 'bi-bank')">💼 เงินเดือน</span>
                <span class="quick-tag" onclick="fillAccount('แกป (Grab/Rider)', 'E-Wallet', '#10b981', 'bi-bicycle')">🛵 แกป (Grab)</span>
                <span class="quick-tag" onclick="fillAccount('ร้านหมี่ (Noodle Shop)', 'Cash', '#f59e0b', 'bi-shop')">🍜 ร้านหมี่</span>
                <span class="quick-tag" onclick="fillAccount('เงินเก็บสำรอง (Savings)', 'Savings', '#8b5cf6', 'bi-piggy-bank')">🐷 เงินเก็บ</span>
                <span class="quick-tag" onclick="fillAccount('กระเป๋าเงินสด (Cash)', 'Cash', '#06b6d4', 'bi-wallet2')">💵 กระเป๋าเงินสด</span>
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label fw-semibold small text-muted">ชื่อบัญชี / กิจการ <span class="text-danger">*</span></label>
            <input type="text" name="account_name" id="inputAccName" class="form-control" placeholder="เช่น เงินเดือน, ร้านหมี่, แกป" required>
          </div>

          <div class="row g-2 mb-3">
            <div class="col-6">
              <label class="form-label fw-semibold small text-muted">ประเภท</label>
              <select name="account_type" id="inputAccType" class="form-select">
                <option value="Cash">เงินสด (Cash)</option>
                <option value="Bank">บัญชีธนาคาร (Bank)</option>
                <option value="E-Wallet">E-Wallet / บัญชีแอป</option>
                <option value="Savings">เงินออม (Savings)</option>
                <option value="Credit Card">บัตรเครดิต</option>
              </select>
            </div>
            <div class="col-6">
              <label class="form-label fw-semibold small text-muted">โทนสี</label>
              <select name="color" id="inputAccColor" class="form-select">
                <option value="#6366f1" style="color: #6366f1;">🟣 สีม่วงคราม</option>
                <option value="#10b981" style="color: #10b981;">🟢 สีเขียวมรกต</option>
                <option value="#f59e0b" style="color: #f59e0b;">🟠 สีส้มสดใส</option>
                <option value="#3b82f6" style="color: #3b82f6;">🔵 สีน้ำเงิน</option>
                <option value="#f43f5e" style="color: #f43f5e;">🔴 สีแดงกุหลาบ</option>
                <option value="#06b6d4" style="color: #06b6d4;">🩵 สีฟ้าสว่าง</option>
              </select>
            </div>
          </div>

          <div class="mb-2">
            <label class="form-label fw-semibold small text-muted">ไอคอนประจำบัญชี</label>
            <div class="d-flex flex-wrap gap-2 pt-1" id="iconSelector">
                <?php 
                $icons = ['bi-wallet2', 'bi-bank', 'bi-briefcase-fill', 'bi-bicycle', 'bi-shop', 'bi-piggy-bank', 'bi-cash-stack', 'bi-cart-fill', 'bi-cup-hot-fill', 'bi-phone'];
                foreach ($icons as $idx => $ic):
                ?>
                <div class="form-check form-check-inline m-0">
                    <input class="btn-check" type="radio" name="icon" id="ic_<?= $idx ?>" value="<?= $ic ?>" <?= $idx === 0 ? 'checked' : '' ?>>
                    <label class="btn btn-outline-light border text-dark p-2 rounded-circle d-flex align-items-center justify-content-center" for="ic_<?= $idx ?>" style="width: 38px; height: 38px;">
                        <i class="bi <?= $ic ?>"></i>
                    </label>
                </div>
                <?php endforeach; ?>
            </div>
          </div>

        </div>
        <div class="modal-footer border-top-0 pt-0">
          <button type="button" class="btn btn-light rounded-pill px-3" data-bs-dismiss="modal">ยกเลิก</button>
          <button type="submit" class="btn btn-primary-custom rounded-pill px-4">บันทึกและเริ่มใช้งาน</button>
        </div>
      </form>
    </div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script>
function fillAccount(name, type, color, icon) {
    document.getElementById('inputAccName').value = name;
    document.getElementById('inputAccType').value = type;
    document.getElementById('inputAccColor').value = color;
    const radios = document.querySelectorAll('input[name="icon"]');
    radios.forEach(r => {
        if (r.value === icon) r.checked = true;
    });
}
</script>
</body>
</html>
