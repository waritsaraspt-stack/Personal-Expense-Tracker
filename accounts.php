<?php
declare(strict_types=1);

require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

require_login();
$userId = get_current_user_id();

// Handle Delete Account
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'delete') {
    verify_csrf();
    $delId = (int)($_POST['account_id'] ?? 0);

    // Check ownership
    $stmt = $pdo->prepare("SELECT account_name FROM accounts WHERE account_id = ? AND (user_id = ? OR user_id = 1)");
    $stmt->execute([$delId, $userId]);
    $acc = $stmt->fetch();

    if ($acc) {
        // Reassign transactions to NULL or another account, or delete
        $updTx = $pdo->prepare("UPDATE transactions SET account_id = NULL WHERE account_id = ?");
        $updTx->execute([$delId]);

        $delStmt = $pdo->prepare("DELETE FROM accounts WHERE account_id = ?");
        $delStmt->execute([$delId]);

        if (($_SESSION['active_account_id'] ?? null) === $delId) {
            unset($_SESSION['active_account_id']);
        }
        flash('success', "ลบบัญชี \"{$acc['account_name']}\" สำเร็จ");
    } else {
        flash('error', 'ไม่พบบัญชีที่ต้องการลบ');
    }
    redirect('accounts.php');
}

// Handle Edit Account
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'edit') {
    verify_csrf();
    $editId = (int)($_POST['account_id'] ?? 0);
    $name = trim((string)($_POST['account_name'] ?? ''));
    $type = trim((string)($_POST['account_type'] ?? 'Cash'));
    $color = trim((string)($_POST['color'] ?? '#6366f1'));
    $icon = trim((string)($_POST['icon'] ?? 'bi-wallet2'));

    if ($name === '') {
        flash('error', 'กรุณาระบุชื่อบัญชี');
    } else {
        $stmt = $pdo->prepare("UPDATE accounts SET account_name = ?, account_type = ?, color = ?, icon = ? WHERE account_id = ? AND (user_id = ? OR user_id = 1)");
        $stmt->execute([$name, $type, $color, $icon, $editId, $userId]);
        flash('success', "แก้ไขข้อมูลบัญชี \"{$name}\" เรียบร้อยแล้ว");
    }
    redirect('accounts.php');
}

$pageTitle = 'จัดการบัญชีและกระเป๋าเงิน';
$activePage = 'accounts';
$accounts = get_all_accounts_with_balance($pdo);

require __DIR__ . '/includes/header.php';
?>

<div class="row g-4">
    <!-- List of Accounts -->
    <div class="col-12 col-lg-8">
        <div class="card-soft form-card">
            <div class="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
                <div>
                    <h3 class="section-title"><i class="bi bi-wallet2 text-primary me-2"></i>บัญชีและกระเป๋าเงินทั้งหมด</h3>
                    <div class="section-subtitle">จัดการ แก้ไข และกำหนดบัญชีสำหรับบันทึกรายรับ-รายจ่ายของคุณ</div>
                </div>
                <a href="select_account.php" class="btn btn-outline-primary btn-sm rounded-pill px-3">
                    <i class="bi bi-check-circle me-1"></i> หน้าเลือกบัญชี
                </a>
            </div>

            <?php if (empty($accounts)): ?>
                <div class="text-center py-5">
                    <i class="bi bi-wallet2 text-muted" style="font-size: 3rem;"></i>
                    <h5 class="mt-3 text-muted">ยังไม่มีบัญชีในระบบ</h5>
                    <p class="text-muted small">เพิ่มบัญชีใหม่ได้จากแบบฟอร์มด้านขวา</p>
                </div>
            <?php else: ?>
                <div class="row g-3">
                    <?php foreach ($accounts as $acc): 
                        $color = $acc['color'] ?: '#6366f1';
                        $isActive = ((int)$acc['account_id'] === (int)($_SESSION['active_account_id'] ?? 0));
                    ?>
                        <div class="col-12 col-md-6">
                            <div class="p-3 border rounded-4 bg-white shadow-sm d-flex flex-column justify-content-between h-100" style="border-left: 5px solid <?= e($color) ?> !important;">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div class="d-flex align-items-center gap-3">
                                        <div class="avatar-circle shadow-sm" style="background: <?= e($color) ?>; color: #fff; width: 44px; height: 44px;">
                                            <i class="bi <?= e($acc['icon'] ?: 'bi-wallet2') ?>"></i>
                                        </div>
                                        <div>
                                            <h5 class="fw-bold text-dark m-0"><?= e($acc['account_name']) ?></h5>
                                            <span class="badge bg-light text-secondary border mt-1"><?= e($acc['account_type']) ?></span>
                                            <?php if ($isActive): ?>
                                                <span class="badge bg-success-subtle text-success border border-success-subtle ms-1">กำลังใช้งาน</span>
                                            <?php endif; ?>
                                        </div>
                                    </div>
                                    
                                    <div class="dropdown">
                                        <button class="btn btn-sm btn-light border-0" type="button" data-bs-toggle="dropdown">
                                            <i class="bi bi-three-dots-vertical"></i>
                                        </button>
                                        <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0" style="border-radius: 12px;">
                                            <li>
                                                <a class="dropdown-item" href="select_account.php?select=<?= (int)$acc['account_id'] ?>">
                                                    <i class="bi bi-check2-circle me-2 text-success"></i> สลับใช้งานบัญชีนี้
                                                </a>
                                            </li>
                                            <li>
                                                <button class="dropdown-item" type="button" onclick='openEditModal(<?= json_encode($acc) ?>)'>
                                                    <i class="bi bi-pencil-square me-2 text-primary"></i> แก้ไขข้อมูล
                                                </button>
                                            </li>
                                            <li><hr class="dropdown-divider"></li>
                                            <li>
                                                <form action="accounts.php" method="POST" onsubmit="return confirm('ยืนยันที่จะลบบัญชี <?= e($acc['account_name']) ?> หรือไม่?');">
                                                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                                    <input type="hidden" name="action" value="delete">
                                                    <input type="hidden" name="account_id" value="<?= (int)$acc['account_id'] ?>">
                                                    <button type="submit" class="dropdown-item text-danger">
                                                        <i class="bi bi-trash3 me-2"></i> ลบบัญชี
                                                    </button>
                                                </form>
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <div class="pt-2 border-top d-flex align-items-center justify-content-between">
                                    <div>
                                        <div class="text-muted small">ยอดเงินคงเหลือ</div>
                                        <div class="fw-bold text-dark" style="font-size: 1.15rem;">฿<?= money((float)$acc['current_balance']) ?></div>
                                    </div>
                                    <span class="text-muted small"><?= (int)$acc['transaction_count'] ?> รายการ</span>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>

    <!-- Create Account Form -->
    <div class="col-12 col-lg-4">
        <div class="card-soft form-card">
            <div class="mb-3">
                <h4 class="section-title"><i class="bi bi-plus-circle text-primary me-2"></i>สร้างบัญชีใหม่</h4>
                <div class="section-subtitle">เพิ่มบัญชี เช่น เงินเดือน, ร้านหมี่, แกป</div>
            </div>

            <form action="accounts_create.php" method="POST">
                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                <input type="hidden" name="return_url" value="accounts.php">

                <div class="mb-3">
                    <label class="form-label fw-semibold small text-muted">ชื่อบัญชี / กิจการ <span class="text-danger">*</span></label>
                    <input type="text" name="account_name" class="form-control" placeholder="เช่น บัญชีเงินเดือน, แกป" required>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-semibold small text-muted">ประเภทบัญชี</label>
                    <select name="account_type" class="form-select">
                        <option value="Cash">เงินสด (Cash)</option>
                        <option value="Bank">บัญชีธนาคาร (Bank)</option>
                        <option value="E-Wallet">E-Wallet / บัญชีแอป</option>
                        <option value="Savings">เงินออม (Savings)</option>
                        <option value="Credit Card">บัตรเครดิต</option>
                    </select>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-semibold small text-muted">โทนสีแสดงผล</label>
                    <select name="color" class="form-select">
                        <option value="#6366f1">🟣 สีม่วงคราม (Indigo)</option>
                        <option value="#10b981">🟢 สีเขียวมรกต (Green)</option>
                        <option value="#f59e0b">🟠 สีส้มสดใส (Amber)</option>
                        <option value="#3b82f6">🔵 สีน้ำเงิน (Blue)</option>
                        <option value="#f43f5e">🔴 สีแดงกุหลาบ (Rose)</option>
                        <option value="#06b6d4">🩵 สีฟ้าสว่าง (Cyan)</option>
                    </select>
                </div>

                <div class="mb-3">
                    <label class="form-label fw-semibold small text-muted">ไอคอน</label>
                    <div class="d-flex flex-wrap gap-2">
                        <?php 
                        $icons = ['bi-wallet2', 'bi-bank', 'bi-briefcase-fill', 'bi-bicycle', 'bi-shop', 'bi-piggy-bank', 'bi-cash-stack', 'bi-cart-fill'];
                        foreach ($icons as $idx => $ic):
                        ?>
                        <div class="form-check form-check-inline m-0">
                            <input class="btn-check" type="radio" name="icon" id="c_ic_<?= $idx ?>" value="<?= $ic ?>" <?= $idx === 0 ? 'checked' : '' ?>>
                            <label class="btn btn-outline-light border text-dark p-2 rounded-circle" for="c_ic_<?= $idx ?>" style="width: 38px; height: 38px;">
                                <i class="bi <?= $ic ?>"></i>
                            </label>
                        </div>
                        <?php endforeach; ?>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary-custom w-100 py-2 mt-2">
                    <i class="bi bi-plus-lg me-1"></i> บันทึกบัญชีใหม่
                </button>
            </form>
        </div>
    </div>
</div>

<!-- Modal Edit Account -->
<div class="modal fade" id="modalEditAccount" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 20px;">
      <div class="modal-header border-bottom-0 pb-0">
        <h5 class="modal-title fw-bold text-main"><i class="bi bi-pencil-square text-primary me-2"></i>แก้ไขบัญชี</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <form action="accounts.php" method="POST">
        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
        <input type="hidden" name="action" value="edit">
        <input type="hidden" name="account_id" id="edit_acc_id">

        <div class="modal-body pt-3">
          <div class="mb-3">
            <label class="form-label fw-semibold small text-muted">ชื่อบัญชี <span class="text-danger">*</span></label>
            <input type="text" name="account_name" id="edit_acc_name" class="form-control" required>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-6">
              <label class="form-label fw-semibold small text-muted">ประเภท</label>
              <select name="account_type" id="edit_acc_type" class="form-select">
                <option value="Cash">เงินสด</option>
                <option value="Bank">ธนาคาร</option>
                <option value="E-Wallet">E-Wallet</option>
                <option value="Savings">เงินออม</option>
                <option value="Credit Card">บัตรเครดิต</option>
              </select>
            </div>
            <div class="col-6">
              <label class="form-label fw-semibold small text-muted">โทนสี</label>
              <select name="color" id="edit_acc_color" class="form-select">
                <option value="#6366f1">🟣 ม่วง</option>
                <option value="#10b981">🟢 เขียว</option>
                <option value="#f59e0b">🟠 ส้ม</option>
                <option value="#3b82f6">🔵 น้ำเงิน</option>
                <option value="#f43f5e">🔴 แดง</option>
                <option value="#06b6d4">🩵 ฟ้า</option>
              </select>
            </div>
          </div>
          <div class="mb-2">
            <label class="form-label fw-semibold small text-muted">ไอคอน</label>
            <div class="d-flex flex-wrap gap-2">
                <?php foreach ($icons as $idx => $ic): ?>
                <div class="form-check form-check-inline m-0">
                    <input class="btn-check" type="radio" name="icon" id="edit_ic_<?= $idx ?>" value="<?= $ic ?>">
                    <label class="btn btn-outline-light border text-dark p-2 rounded-circle" for="edit_ic_<?= $idx ?>" style="width: 38px; height: 38px;">
                        <i class="bi <?= $ic ?>"></i>
                    </label>
                </div>
                <?php endforeach; ?>
            </div>
          </div>
        </div>
        <div class="modal-footer border-top-0 pt-0">
          <button type="button" class="btn btn-light rounded-pill px-3" data-bs-dismiss="modal">ยกเลิก</button>
          <button type="submit" class="btn btn-primary-custom rounded-pill px-4">บันทึกการแก้ไข</button>
        </div>
      </form>
    </div>
  </div>
</div>

<script>
function openEditModal(acc) {
    document.getElementById('edit_acc_id').value = acc.account_id;
    document.getElementById('edit_acc_name').value = acc.account_name;
    document.getElementById('edit_acc_type').value = acc.account_type;
    document.getElementById('edit_acc_color').value = acc.color;
    
    const radios = document.querySelectorAll('#modalEditAccount input[name="icon"]');
    radios.forEach(r => {
        if (r.value === acc.icon) r.checked = true;
    });

    const modal = new bootstrap.Modal(document.getElementById('modalEditAccount'));
    modal.show();
}
</script>

<?php require __DIR__ . '/includes/footer.php'; ?>
