<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: filter_input(INPUT_POST, 'transaction_id', FILTER_VALIDATE_INT);
if (!$id) {
    flash('error', 'ไม่พบรหัสรายการที่ต้องการแก้ไข');
    redirect('transactions.php');
}

$pageTitle = 'แก้ไขรายการ #' . $id;
$activePage = 'transactions';
$errors = [];
$categories = $pdo->query("SELECT category_id, category_name, transaction_type FROM categories ORDER BY transaction_type, category_name")->fetchAll();
$accounts = $pdo->query("SELECT account_id, account_name, account_type FROM accounts ORDER BY account_id ASC")->fetchAll();

$stmt = $pdo->prepare("SELECT * FROM transactions WHERE transaction_id = ?");
$stmt->execute([$id]);
$data = $stmt->fetch();
if (!$data) {
    flash('error', 'ไม่พบรายการที่ต้องการแก้ไขในฐานข้อมูล');
    redirect('transactions.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $data['account_id']       = trim((string)($_POST['account_id'] ?? '1'));
    $data['transaction_date'] = trim((string)($_POST['transaction_date'] ?? ''));
    $data['transaction_type'] = trim((string)($_POST['transaction_type'] ?? ''));
    $data['category_id']      = trim((string)($_POST['category_id'] ?? ''));
    $data['description']      = trim((string)($_POST['description'] ?? ''));
    $data['amount']           = trim((string)($_POST['amount'] ?? ''));
    $data['payment_method']   = trim((string)($_POST['payment_method'] ?? ''));
    $data['note']             = trim((string)($_POST['note'] ?? ''));
    $amount                   = filter_var($data['amount'], FILTER_VALIDATE_FLOAT);
    $categoryId               = filter_var($data['category_id'], FILTER_VALIDATE_INT);
    $accountId                = filter_var($data['account_id'], FILTER_VALIDATE_INT) ?: 1;

    if ($data['transaction_date'] === '') {
        $errors[] = 'กรุณาระบุวันที่ทำรายการ';
    }
    if (!valid_type($data['transaction_type'])) {
        $errors[] = 'ประเภท Transaction ไม่ถูกต้อง';
    }
    if (!$categoryId) {
        $errors[] = 'กรุณาเลือกหมวดหมู่';
    }
    if ($data['description'] === '') {
        $errors[] = 'กรุณาระบุรายละเอียดรายการ';
    }
    if ($amount === false || $amount <= 0) {
        $errors[] = 'จำนวนเงิน (Amount) ต้องมากกว่า 0 บาท';
    }
    if (!valid_payment_method($data['payment_method'])) {
        $errors[] = 'วิธีชำระเงินไม่ถูกต้อง';
    }

    if (!$errors) {
        $catStmt = $pdo->prepare("SELECT category_id FROM categories WHERE category_id = ? AND transaction_type = ?");
        $catStmt->execute([$categoryId, $data['transaction_type']]);
        if (!$catStmt->fetch()) {
            $errors[] = 'หมวดหมู่ไม่ตรงกับประเภท Transaction ที่เลือก';
        }
    }

    if (!$errors) {
        $update = $pdo->prepare("UPDATE transactions SET account_id=?, category_id=?, transaction_date=?, transaction_type=?, description=?, amount=?, payment_method=?, note=? WHERE transaction_id=?");
        $update->execute([$accountId, $categoryId, $data['transaction_date'], $data['transaction_type'], $data['description'], $amount, $data['payment_method'], $data['note'], $id]);
        flash('success', 'แก้ไข Transaction เรียบร้อยแล้ว');
        redirect('transactions.php');
    }
}

require __DIR__ . '/includes/header.php';
?>

<div class="row justify-content-center">
  <div class="col-12 col-xl-9">
    <div class="card-soft form-card">
      <div class="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
        <div>
          <h3 class="section-title"><i class="bi bi-pencil-square me-2 text-primary"></i>แก้ไข Transaction #<?= (int)$id ?></h3>
          <div class="section-subtitle">แก้ไขข้อมูลรายการเดิมและบันทึกกลับสู่ระบบ</div>
        </div>
        <a href="transactions.php" class="btn btn-light btn-sm">
          <i class="bi bi-arrow-left me-1"></i> ย้อนกลับ
        </a>
      </div>

      <?php if ($errors): ?>
        <div class="alert alert-custom alert-custom-danger mb-4">
          <div class="alert-icon"><i class="bi bi-exclamation-triangle-fill"></i></div>
          <div class="alert-content">
            <strong class="d-block mb-1">กรุณาตรวจสอบข้อมูล:</strong>
            <ul class="mb-0 ps-3">
              <?php foreach ($errors as $err): ?>
                <li><?= e($err) ?></li>
              <?php endforeach; ?>
            </ul>
          </div>
        </div>
      <?php endif; ?>

      <form method="post" id="transactionForm">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="transaction_id" value="<?= (int)$id ?>">

        <!-- Segmented Type Selector -->
        <div class="mb-4">
          <label class="form-label"><i class="bi bi-toggles"></i> เลือกประเภทรายการ *</label>
          <div class="type-segmented-control">
            <button type="button" class="type-btn <?= $data['transaction_type'] === 'Expense' ? 'active-expense' : '' ?>" data-target-type="Expense">
              <i class="bi bi-arrow-up-right-circle-fill"></i>
              <span>Expense (รายจ่าย)</span>
            </button>
            <button type="button" class="type-btn <?= $data['transaction_type'] === 'Income' ? 'active-income' : '' ?>" data-target-type="Income">
              <i class="bi bi-arrow-down-left-circle-fill"></i>
              <span>Income (รายรับ)</span>
            </button>
          </div>
          <select class="form-select d-none" name="transaction_type" id="transaction_type" required>
            <option value="Expense" <?= $data['transaction_type'] === 'Expense' ? 'selected' : '' ?>>Expense</option>
            <option value="Income" <?= $data['transaction_type'] === 'Income' ? 'selected' : '' ?>>Income</option>
          </select>
        </div>

        <div class="row g-4">
          <!-- Account Selection -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-wallet2"></i> กระเป๋าเงิน / บัญชี *</label>
            <select class="form-select" name="account_id" id="account_id" required>
              <?php foreach ($accounts as $acc): ?>
                <option value="<?= (int)$acc['account_id'] ?>" <?= (int)($data['account_id'] ?? 1) === (int)$acc['account_id'] ? 'selected' : '' ?>>
                  💼 <?= e($acc['account_name']) ?> (<?= e($acc['account_type']) ?>)
                </option>
              <?php endforeach; ?>
            </select>
          </div>

          <!-- Date -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-calendar3"></i> วันที่ทำรายการ *</label>
            <input class="form-control" type="date" name="transaction_date" value="<?= e($data['transaction_date']) ?>" required>
          </div>

          <!-- Category -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-tags"></i> หมวดหมู่ *</label>
            <select class="form-select" name="category_id" id="category_id" required>
              <option value="">-- เลือกหมวดหมู่ --</option>
              <?php foreach ($categories as $cat): ?>
                <option value="<?= (int)$cat['category_id'] ?>" data-type="<?= e($cat['transaction_type']) ?>" <?= (string)$data['category_id'] === (string)$cat['category_id'] ? 'selected' : '' ?>>
                  <?= e($cat['category_name']) ?> (<?= e($cat['transaction_type']) ?>)
                </option>
              <?php endforeach; ?>
            </select>
          </div>

          <!-- Description -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-card-text"></i> รายละเอียด / คำอธิบาย *</label>
            <input class="form-control" type="text" name="description" value="<?= e($data['description']) ?>" maxlength="255" required>
          </div>

          <!-- Amount -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-cash"></i> จำนวนเงิน (บาท) *</label>
            <input class="form-control" type="number" name="amount" id="amount" value="<?= e((string)$data['amount']) ?>" min="0.01" step="0.01" required>
          </div>

          <!-- Payment Method -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-credit-card-2-front"></i> วิธีชำระเงิน *</label>
            <select class="form-select" name="payment_method" required>
              <?php foreach (['Cash' => 'เงินสด (Cash)', 'Bank Transfer' => 'โอนเงิน (Bank Transfer)', 'Credit Card' => 'บัตรเครดิต (Credit Card)', 'E-Wallet' => 'กระเป๋าเงินออนไลน์ (E-Wallet)'] as $methodKey => $methodLabel): ?>
                <option value="<?= $methodKey ?>" <?= $data['payment_method'] === $methodKey ? 'selected' : '' ?>>
                  <?= $methodLabel ?>
                </option>
              <?php endforeach; ?>
            </select>
          </div>

          <!-- Note -->
          <div class="col-12 col-md-6">
            <label class="form-label"><i class="bi bi-journal-text"></i> บันทึกเพิ่มเติม (Note)</label>
            <textarea class="form-control" name="note" rows="2" maxlength="500"><?= e($data['note']) ?></textarea>
          </div>

          <!-- Live Amount Preview Box -->
          <div class="col-12">
            <div class="preview-box" id="amountPreview">
              <div class="preview-label" id="previewLabel">ตัวอย่างการแสดงผลยอดเงิน</div>
              <div class="preview-amount" id="previewAmount">0.00 THB</div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="col-12 d-flex justify-content-end gap-3 pt-2">
            <a href="transactions.php" class="btn btn-light px-4">ยกเลิก</a>
            <button class="btn btn-primary px-4 d-flex align-items-center gap-2" type="submit">
              <i class="bi bi-check2-circle"></i>
              <span>บันทึกการแก้ไข</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
