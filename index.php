<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

require_login();
$userId = get_current_user_id();

$pageTitle = 'Dashboard';
$activePage = 'dashboard';

// If user has not chosen an account yet, redirect to select_account.php
$activeAccId = get_active_account_id($pdo);
if ($activeAccId === null) {
    $stmtAccCheck = $pdo->prepare("SELECT COUNT(*) FROM accounts WHERE user_id = ? OR user_id IS NULL OR user_id = 1");
    $stmtAccCheck->execute([$userId]);
    if ((int)$stmtAccCheck->fetchColumn() === 0) {
        redirect('select_account.php');
    }
}

if ($activeAccId !== null) {
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(CASE WHEN transaction_type='Income' THEN amount ELSE 0 END),0) AS total_income,
                                COALESCE(SUM(CASE WHEN transaction_type='Expense' THEN amount ELSE 0 END),0) AS total_expense
                         FROM transactions WHERE account_id = ? AND (user_id = ? OR user_id IS NULL OR user_id = 1)");
    $stmt->execute([$activeAccId, $userId]);
    
    $recentStmt = $pdo->prepare("SELECT t.transaction_id,t.transaction_date,t.transaction_type,t.description,t.amount,t.payment_method,c.category_name,a.account_name,a.color AS account_color
                               FROM transactions t 
                               INNER JOIN categories c ON c.category_id=t.category_id
                               LEFT JOIN accounts a ON a.account_id=t.account_id
                               WHERE t.account_id = ? AND (t.user_id = ? OR t.user_id IS NULL OR t.user_id = 1)
                               ORDER BY t.transaction_date DESC, t.transaction_id DESC LIMIT 8");
    $recentStmt->execute([$activeAccId, $userId]);

    $countStmt = $pdo->prepare("SELECT COUNT(*) AS total_transactions FROM transactions WHERE account_id = ? AND (user_id = ? OR user_id IS NULL OR user_id = 1)");
    $countStmt->execute([$activeAccId, $userId]);
} else {
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(CASE WHEN transaction_type='Income' THEN amount ELSE 0 END),0) AS total_income,
                                COALESCE(SUM(CASE WHEN transaction_type='Expense' THEN amount ELSE 0 END),0) AS total_expense
                         FROM transactions WHERE (user_id = ? OR user_id IS NULL OR user_id = 1)");
    $stmt->execute([$userId]);
    
    $recentStmt = $pdo->prepare("SELECT t.transaction_id,t.transaction_date,t.transaction_type,t.description,t.amount,t.payment_method,c.category_name,a.account_name,a.color AS account_color
                               FROM transactions t 
                               INNER JOIN categories c ON c.category_id=t.category_id
                               LEFT JOIN accounts a ON a.account_id=t.account_id
                               WHERE (t.user_id = ? OR t.user_id IS NULL OR t.user_id = 1)
                               ORDER BY t.transaction_date DESC, t.transaction_id DESC LIMIT 8");
    $recentStmt->execute([$userId]);
    
    $countStmt = $pdo->prepare("SELECT COUNT(*) AS total_transactions FROM transactions WHERE (user_id = ? OR user_id IS NULL OR user_id = 1)");
    $countStmt->execute([$userId]);
}

$summary = $stmt->fetch();
$totalIncome = (float)($summary['total_income'] ?? 0);
$totalExpense = (float)($summary['total_expense'] ?? 0);
$balance = $totalIncome - $totalExpense;
$recent = $recentStmt->fetchAll();
$totalTransactions = (int)$countStmt->fetch()['total_transactions'];

$countCatStmt = $pdo->query("SELECT COUNT(*) AS total_categories FROM categories");
$totalCategories = (int)$countCatStmt->fetch()['total_categories'];

$expenseRatio = $totalIncome > 0 ? min(100, round(($totalExpense / $totalIncome) * 100, 1)) : 0;

require __DIR__ . '/includes/header.php';
?>

<!-- Hero Greeting Banner -->
<div class="hero-banner d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
  <div>
    <div class="hero-greeting">
      <span>สวัสดีวันใหม่! ยินดีต้อนรับสู่ระบบบันทึกรายรับ-รายจ่าย</span>
      <span>✨</span>
    </div>
    <p class="hero-subtitle">
      <?php if ($activeAccountObj): ?>
        กำลังแสดงข้อมูลกระเป๋า: <strong><?= e($activeAccountObj['account_name']) ?></strong> (<?= e($activeAccountObj['account_type']) ?>)
      <?php else: ?>
        กำลังแสดงข้อมูล: <strong>รวมทุกกระเป๋าเงิน (All Accounts)</strong>
      <?php endif; ?>
    </p>
  </div>
  <div class="d-flex align-items-center gap-2 flex-wrap">
    <button type="button" class="btn btn-light btn-sm fw-bold px-3 py-2 shadow-sm rounded-pill" id="btnHeroSwitchAccount">
      <i class="bi bi-wallet2 text-primary me-1"></i> สลับกระเป๋าเงิน
    </button>
    <button type="button" class="btn btn-primary-gradient btn-sm fw-bold px-3 py-2 shadow-sm rounded-pill text-white" id="btnHeroQuickTx">
      <i class="bi bi-plus-circle-fill me-1"></i> + บันทึกรายการด่วน
    </button>
  </div>
</div>

<!-- Summary Cards (Income, Expense, Balance) -->
<div class="row g-3 mb-4">
  <div class="col-12 col-md-4">
    <div class="summary-card income">
      <div class="summary-card-header">
        <div class="icon-bubble">
          <i class="bi bi-arrow-down-left-circle-fill"></i>
        </div>
        <span class="badge-type badge-income"><i class="bi bi-graph-up-arrow"></i> รายรับ</span>
      </div>
      <div>
        <h6 class="summary-card-title">รายรับรวม</h6>
        <div class="value">฿<?= money($totalIncome) ?></div>
        <div class="caption-tag">
          <i class="bi bi-check-circle-fill text-success"></i> <?= $activeAccountObj ? e($activeAccountObj['account_name']) : 'ทุกกระเป๋าเงิน' ?>
        </div>
      </div>
    </div>
  </div>

  <div class="col-12 col-md-4">
    <div class="summary-card expense">
      <div class="summary-card-header">
        <div class="icon-bubble">
          <i class="bi bi-arrow-up-right-circle-fill"></i>
        </div>
        <span class="badge-type badge-expense"><i class="bi bi-graph-down-arrow"></i> รายจ่าย</span>
      </div>
      <div>
        <h6 class="summary-card-title">รายจ่ายรวม</h6>
        <div class="value">฿<?= money($totalExpense) ?></div>
        <div class="caption-tag">
          <i class="bi bi-dash-circle-fill text-danger"></i> <?= $activeAccountObj ? e($activeAccountObj['account_name']) : 'ทุกกระเป๋าเงิน' ?>
        </div>
      </div>
    </div>
  </div>

  <div class="col-12 col-md-4">
    <div class="summary-card balance">
      <div class="summary-card-header">
        <div class="icon-bubble">
          <i class="bi bi-wallet2"></i>
        </div>
        <span class="hero-badge"><i class="bi bi-stars"></i> ยอดคงเหลือสุทธิ</span>
      </div>
      <div>
        <h6 class="summary-card-title">ยอดเงินคงเหลือ</h6>
        <div class="value">฿<?= money($balance) ?></div>
        <div class="caption-tag">
          <i class="bi bi-info-circle-fill"></i> Income - Expense
        </div>
      </div>
    </div>
  </div>
</div>



<!-- Main Section: Recent Transactions & Overview Widget -->
<div class="row g-3">
  <!-- Recent Transactions Table -->
  <div class="col-12 col-xl-8">
    <div class="card-soft table-card">
      <div class="table-head">
        <div>
          <h3 class="section-title"><i class="bi bi-clock-history me-2 text-primary"></i>รายการล่าสุด</h3>
          <div class="section-subtitle">แสดงรายการ 8 รายการล่าสุดที่บันทึกไว้ในระบบ</div>
        </div>
        <a href="transactions.php" class="btn btn-light btn-sm">
          ดูทั้งหมด <i class="bi bi-arrow-right ms-1"></i>
        </a>
      </div>

      <?php if (!$recent): ?>
        <div class="empty-state">
          <div class="empty-icon-wrap">
            <i class="bi bi-receipt"></i>
          </div>
          <h5>ยังไม่มีรายการในระบบ</h5>
          <p class="text-muted">เริ่มต้นง่ายๆ ด้วยการบันทึกรายรับหรือรายจ่ายรายการแรกของคุณ</p>
          <a class="btn btn-primary btn-sm px-3 mt-2" href="create.php">
            <i class="bi bi-plus-lg me-1"></i>บันทึกรายการแรก
          </a>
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
                <th class="text-end">จำนวนเงิน</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($recent as $row): ?>
                <tr>
                  <td>
                    <span class="fw-semibold text-secondary">
                      <i class="bi bi-calendar-event me-1 text-muted"></i><?= e(date('d/m/Y', strtotime($row['transaction_date']))) ?>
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
                  <td class="text-end">
                    <span class="<?= $row['transaction_type'] === 'Income' ? 'amount-income' : 'amount-expense' ?>">
                      <?= $row['transaction_type'] === 'Income' ? '+' : '-' ?>฿<?= money((float)$row['amount']) ?>
                    </span>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      <?php endif; ?>
    </div>
  </div>

  <!-- Financial Health & System Overview Widget -->
  <div class="col-12 col-xl-4">
    <div class="overview-widget h-100 d-flex flex-column justify-content-between">
      <div>
        <div class="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h4 class="section-title"><i class="bi bi-pie-chart-fill me-2 text-primary"></i>ภาพรวมระบบ</h4>
            <div class="section-subtitle">สถิติและสถานะการเงินปัจจุบัน</div>
          </div>
          <span class="badge bg-light text-dark border px-2 py-1"><i class="bi bi-lightning-charge-fill text-warning"></i> สดใหม่</span>
        </div>

        <!-- Expense Ratio Progress -->
        <div class="ratio-progress-container">
          <div class="ratio-progress-labels">
            <span class="text-muted">สัดส่วนรายจ่ายต่อรายรับ</span>
            <span class="fw-bold <?= $expenseRatio > 80 ? 'text-danger' : ($expenseRatio > 50 ? 'text-warning' : 'text-success') ?>">
              <?= $expenseRatio ?>%
            </span>
          </div>
          <div class="custom-progress">
            <div class="custom-progress-bar" style="width: <?= $expenseRatio ?>%"></div>
          </div>
          <div class="d-flex justify-content-between mt-1 text-muted" style="font-size: 11px;">
            <span>0%</span>
            <span>เป้าหมาย < 70%</span>
            <span>100%</span>
          </div>
        </div>

        <!-- Stat Item Boxes -->
        <div class="widget-stat-box">
          <div class="stat-info">
            <div class="stat-icon primary"><i class="bi bi-receipt"></i></div>
            <div>
              <div class="fw-bold text-dark">จำนวนรายการทั้งหมด</div>
              <small class="text-muted">Total Transactions</small>
            </div>
          </div>
          <span class="badge bg-primary-subtle text-primary fw-bold px-3 py-2 rounded-pill"><?= $totalTransactions ?> รายการ</span>
        </div>

        <div class="widget-stat-box">
          <div class="stat-info">
            <div class="stat-icon amber"><i class="bi bi-tags"></i></div>
            <div>
              <div class="fw-bold text-dark">หมวดหมู่ที่ใช้งาน</div>
              <small class="text-muted">Categories</small>
            </div>
          </div>
          <span class="badge bg-warning-subtle text-dark fw-bold px-3 py-2 rounded-pill"><?= $totalCategories ?> หมวดหมู่</span>
        </div>

        <div class="widget-stat-box">
          <div class="stat-info">
            <div class="stat-icon income"><i class="bi bi-arrow-down-left"></i></div>
            <div>
              <div class="fw-bold text-dark">รายรับเฉลี่ยสะสม</div>
              <small class="text-muted">Income total</small>
            </div>
          </div>
          <strong class="text-success">฿<?= money($totalIncome) ?></strong>
        </div>

        <div class="widget-stat-box">
          <div class="stat-info">
            <div class="stat-icon expense"><i class="bi bi-arrow-up-right"></i></div>
            <div>
              <div class="fw-bold text-dark">รายจ่ายเฉลี่ยสะสม</div>
              <small class="text-muted">Expense total</small>
            </div>
          </div>
          <strong class="text-danger">฿<?= money($totalExpense) ?></strong>
        </div>
      </div>

      <div class="mt-4 pt-2 border-top">
        <a href="create.php" class="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2">
          <i class="bi bi-plus-circle-fill"></i>
          <span>เพิ่ม Transaction ใหม่</span>
        </a>
      </div>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
