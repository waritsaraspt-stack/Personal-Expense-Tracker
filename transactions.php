<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

$pageTitle = 'รายการทั้งหมด';
$activePage = 'transactions';
$categories = $pdo->query("SELECT category_id, category_name, transaction_type FROM categories ORDER BY category_name")->fetchAll();
$accounts = $pdo->query("SELECT account_id, account_name, account_type FROM accounts ORDER BY account_id ASC")->fetchAll();
$activeAccId = get_active_account_id($pdo);

$type = trim((string)($_GET['type'] ?? ''));
$categoryId = filter_input(INPUT_GET, 'category_id', FILTER_VALIDATE_INT) ?: null;
$accountId = filter_input(INPUT_GET, 'account_id', FILTER_VALIDATE_INT) ?: $activeAccId;
$from = trim((string)($_GET['from'] ?? ''));
$to = trim((string)($_GET['to'] ?? ''));

$where = [];
$params = [];
if ($accountId) {
    $where[] = 't.account_id = ?';
    $params[] = $accountId;
}
if ($type !== '' && valid_type($type)) {
    $where[] = 't.transaction_type = ?';
    $params[] = $type;
}
if ($categoryId) {
    $where[] = 't.category_id = ?';
    $params[] = $categoryId;
}
if ($from !== '') {
    $where[] = 't.transaction_date >= ?';
    $params[] = $from;
}
if ($to !== '') {
    $where[] = 't.transaction_date <= ?';
    $params[] = $to;
}

$sql = "SELECT t.*, c.category_name, a.account_name, a.color AS account_color 
        FROM transactions t 
        INNER JOIN categories c ON c.category_id=t.category_id
        LEFT JOIN accounts a ON a.account_id=t.account_id";
if ($where) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}
$sql .= ' ORDER BY t.transaction_date DESC, t.transaction_id DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

// Payment icon helper
function get_payment_icon(string $method): string {
    return match($method) {
        'Cash' => '<i class="bi bi-cash-stack text-success"></i>',
        'Bank Transfer' => '<i class="bi bi-bank text-primary"></i>',
        'Credit Card' => '<i class="bi bi-credit-card text-warning"></i>',
        'E-Wallet' => '<i class="bi bi-phone text-info"></i>',
        default => '<i class="bi bi-wallet2"></i>'
    };
}

$isFiltered = !empty($type) || !empty($categoryId) || !empty($from) || !empty($to);

require __DIR__ . '/includes/header.php';
?>

<!-- Filter Bar Card -->
<div class="filter-card mb-4">
  <div class="d-flex align-items-center justify-content-between mb-3">
    <div class="filter-title mb-0">
      <i class="bi bi-funnel-fill text-primary"></i> ค้นหาและกรองข้อมูล
    </div>
    <?php if ($isFiltered): ?>
      <a href="transactions.php" class="btn btn-sm btn-outline-secondary rounded-pill px-3">
        <i class="bi bi-x-circle me-1"></i> ล้างตัวกรองทั้งหมด
      </a>
    <?php endif; ?>
  </div>

  <form class="row g-3 align-items-end" method="get">
    <div class="col-12 col-sm-6 col-lg-3">
      <label class="form-label"><i class="bi bi-wallet2"></i> กระเป๋าเงิน (Account)</label>
      <select class="form-select" name="account_id">
        <option value="">ทุกกระเป๋าเงิน (All Accounts)</option>
        <?php foreach ($accounts as $acc): ?>
          <option value="<?= (int)$acc['account_id'] ?>" <?= (int)$accountId === (int)$acc['account_id'] ? 'selected' : '' ?>>
            💼 <?= e($acc['account_name']) ?> (<?= e($acc['account_type']) ?>)
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <div class="col-12 col-sm-6 col-lg-2">
      <label class="form-label"><i class="bi bi-arrow-left-right"></i> ประเภท (Type)</label>
      <select class="form-select" name="type">
        <option value="">ทั้งหมด (All)</option>
        <option value="Income" <?= $type === 'Income' ? 'selected' : '' ?>>Income (รายรับ)</option>
        <option value="Expense" <?= $type === 'Expense' ? 'selected' : '' ?>>Expense (รายจ่าย)</option>
      </select>
    </div>

    <div class="col-12 col-sm-6 col-lg-3">
      <label class="form-label"><i class="bi bi-tags"></i> หมวดหมู่ (Category)</label>
      <select class="form-select" name="category_id">
        <option value="">ทุกหมวดหมู่ (All)</option>
        <?php foreach ($categories as $cat): ?>
          <option value="<?= (int)$cat['category_id'] ?>" <?= $categoryId === (int)$cat['category_id'] ? 'selected' : '' ?>>
            <?= e($cat['category_name']) ?> (<?= e($cat['transaction_type']) ?>)
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <div class="col-6 col-sm-6 col-lg-2">
      <label class="form-label"><i class="bi bi-calendar-event"></i> จากวันที่</label>
      <input class="form-control" type="date" name="from" value="<?= e($from) ?>">
    </div>

    <div class="col-6 col-sm-6 col-lg-2">
      <label class="form-label"><i class="bi bi-calendar-check"></i> ถึงวันที่</label>
      <input class="form-control" type="date" name="to" value="<?= e($to) ?>">
    </div>

    <div class="col-12 d-flex gap-2 justify-content-end">
      <button class="btn btn-primary px-4" type="submit">
        <i class="bi bi-search me-1"></i> กรองข้อมูล
      </button>
      <a class="btn btn-light" href="transactions.php" title="รีเซ็ตตัวกรอง">
        <i class="bi bi-arrow-counterclockwise me-1"></i> ล้างตัวกรอง
      </a>
    </div>
  </form>
</div>

<!-- Transactions Table Card -->
<div class="card-soft table-card">
  <div class="table-head">
    <div>
      <h3 class="section-title"><i class="bi bi-receipt-cutoff me-2 text-primary"></i>รายการบันทึกทั้งหมด</h3>
      <div class="section-subtitle">
        พบ <strong><?= count($rows) ?></strong> รายการ • เรียงลำดับจากวันที่ล่าสุด
      </div>
    </div>
    <div class="d-flex gap-2">
      <button type="button" class="btn btn-primary-gradient btn-sm px-3" id="btnTransactionsQuickModal">
        <i class="bi bi-plus-lg me-1"></i> บันทึกรายการด่วน
      </button>
    </div>
  </div>

  <?php if (!$rows): ?>
    <div class="empty-state">
      <div class="empty-icon-wrap">
        <i class="bi bi-search"></i>
      </div>
      <h5>ไม่พบข้อมูลตามเงื่อนไข</h5>
      <p class="text-muted">ลองปรับเปลี่ยนตัวกรองค้นหา หรือเริ่มต้นเพิ่มรายการใหม่</p>
      <div class="d-flex justify-content-center gap-2 mt-3">
        <?php if ($isFiltered): ?>
          <a class="btn btn-light btn-sm px-3" href="transactions.php">ล้างตัวกรอง</a>
        <?php endif; ?>
        <a class="btn btn-primary btn-sm px-3" href="create.php">
          <i class="bi bi-plus-lg me-1"></i>เพิ่มรายการ
        </a>
      </div>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>วันที่</th>
            <th>กระเป๋าเงิน</th>
            <th>ประเภท</th>
            <th>หมวดหมู่</th>
            <th>รายละเอียด</th>
            <th>วิธีชำระ</th>
            <th>หมายเหตุ</th>
            <th class="text-end">จำนวนเงิน</th>
            <th class="text-center" style="width: 110px;">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($rows as $row): ?>
            <tr>
              <td>
                <span class="fw-semibold text-secondary">
                  <i class="bi bi-calendar2-day me-1 text-muted"></i><?= e(date('d/m/Y', strtotime($row['transaction_date']))) ?>
                </span>
              </td>
              <td>
                <span class="badge rounded-pill" style="background-color: <?= e($row['account_color'] ?: '#6366f1') ?>18; color: <?= e($row['account_color'] ?: '#6366f1') ?>; font-weight: 600; font-size: 0.75rem; padding: 4px 10px;">
                  <i class="bi bi-wallet2 me-1"></i><?= e($row['account_name'] ?: 'กระเป๋าหลัก') ?>
                </span>
              </td>
              <td>
                <span class="badge-type <?= $row['transaction_type'] === 'Income' ? 'badge-income' : 'badge-expense' ?>">
                  <i class="bi <?= $row['transaction_type'] === 'Income' ? 'bi-plus' : 'bi-dash' ?>"></i><?= e($row['transaction_type']) ?>
                </span>
              </td>
              <td>
                <span class="category-pill">
                  <i class="bi bi-tag-fill text-muted"></i><?= e($row['category_name']) ?>
                </span>
              </td>
              <td>
                <span class="fw-medium text-dark"><?= e($row['description']) ?></span>
              </td>
              <td>
                <span class="payment-badge">
                  <?= get_payment_icon($row['payment_method']) ?>
                  <span><?= e($row['payment_method']) ?></span>
                </span>
              </td>
              <td>
                <?php if (!empty($row['note'])): ?>
                  <span class="text-muted" title="<?= e($row['note']) ?>">
                    <i class="bi bi-chat-left-text me-1"></i><?= e(mb_strimwidth($row['note'], 0, 25, '...')) ?>
                  </span>
                <?php else: ?>
                  <span class="text-muted opacity-50">-</span>
                <?php endif; ?>
              </td>
              <td class="text-end">
                <span class="<?= $row['transaction_type'] === 'Income' ? 'amount-income' : 'amount-expense' ?>">
                  <?= $row['transaction_type'] === 'Income' ? '+' : '-' ?>฿<?= money((float)$row['amount']) ?>
                </span>
              </td>
              <td class="text-center">
                <div class="d-inline-flex gap-1">
                  <a class="action-btn" href="edit.php?id=<?= (int)$row['transaction_id'] ?>" title="แก้ไขรายการ">
                    <i class="bi bi-pencil-square"></i>
                  </a>
                  <form class="d-inline" method="post" action="delete.php" data-confirm-delete="ยืนยันการลบรายการนี้? ข้อมูลจะถูกลบออกจากฐานข้อมูล">
                    <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                    <input type="hidden" name="transaction_id" value="<?= (int)$row['transaction_id'] ?>">
                    <button class="action-btn delete-btn" type="submit" title="ลบรายการ">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
