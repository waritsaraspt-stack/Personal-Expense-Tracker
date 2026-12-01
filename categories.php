<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

$pageTitle = 'จัดการหมวดหมู่';
$activePage = 'categories';
$errors = [];
$name = '';
$type = 'Expense';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string)($_POST['category_name'] ?? ''));
    $type = trim((string)($_POST['transaction_type'] ?? ''));

    if ($name === '') {
        $errors[] = 'กรุณาระบุชื่อหมวดหมู่';
    }
    if (!valid_type($type)) {
        $errors[] = 'ประเภทหมวดหมู่ไม่ถูกต้อง';
    }

    if (!$errors) {
        $dup = $pdo->prepare("SELECT category_id FROM categories WHERE category_name = ? AND transaction_type = ?");
        $dup->execute([$name, $type]);
        if ($dup->fetch()) {
            $errors[] = 'มีหมวดหมู่นี้ในประเภท ' . $type . ' อยู่แล้ว';
        }
    }

    if (!$errors) {
        $stmt = $pdo->prepare("INSERT INTO categories (category_name, transaction_type) VALUES (?, ?)");
        $stmt->execute([$name, $type]);
        flash('success', 'เพิ่มหมวดหมู่ "' . $name . '" เรียบร้อยแล้ว');
        redirect('categories.php');
    }
}

$rows = $pdo->query("SELECT c.category_id, c.category_name, c.transaction_type, COUNT(t.transaction_id) AS transaction_count 
                     FROM categories c 
                     LEFT JOIN transactions t ON t.category_id = c.category_id 
                     GROUP BY c.category_id, c.category_name, c.transaction_type 
                     ORDER BY c.transaction_type, c.category_name")->fetchAll();

require __DIR__ . '/includes/header.php';
?>

<div class="row g-4">
  <!-- Add Category Form -->
  <div class="col-12 col-lg-4">
    <div class="card-soft form-card h-100">
      <div class="mb-4">
        <h3 class="section-title"><i class="bi bi-folder-plus me-2 text-primary"></i>เพิ่มหมวดหมู่ใหม่</h3>
        <div class="section-subtitle">สร้าง Category เพื่อจัดระเบียบรายรับและรายจ่าย</div>
      </div>

      <?php if ($errors): ?>
        <div class="alert alert-custom alert-custom-danger mb-3">
          <div class="alert-icon"><i class="bi bi-exclamation-triangle-fill"></i></div>
          <div class="alert-content">
            <ul class="mb-0 ps-3">
              <?php foreach ($errors as $err): ?>
                <li><?= e($err) ?></li>
              <?php endforeach; ?>
            </ul>
          </div>
        </div>
      <?php endif; ?>

      <form method="post">
        <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">

        <div class="mb-3">
          <label class="form-label"><i class="bi bi-tag"></i> ชื่อหมวดหมู่ *</label>
          <input class="form-control" name="category_name" value="<?= e($name) ?>" maxlength="100" required placeholder="เช่น ค่าอาหาร, เงินเดือน, ค่าเดินทาง">
        </div>

        <div class="mb-4">
          <label class="form-label"><i class="bi bi-arrow-left-right"></i> ประเภทรายการ *</label>
          <select class="form-select" name="transaction_type">
            <option value="Expense" <?= $type === 'Expense' ? 'selected' : '' ?>>Expense (รายจ่าย)</option>
            <option value="Income" <?= $type === 'Income' ? 'selected' : '' ?>>Income (รายรับ)</option>
          </select>
        </div>

        <button class="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2" type="submit">
          <i class="bi bi-plus-lg"></i>
          <span>บันทึกหมวดหมู่</span>
        </button>
      </form>
    </div>
  </div>

  <!-- Categories List Table -->
  <div class="col-12 col-lg-8">
    <div class="card-soft table-card">
      <div class="table-head">
        <div>
          <h3 class="section-title"><i class="bi bi-tags-fill me-2 text-primary"></i>หมวดหมู่ทั้งหมด</h3>
          <div class="section-subtitle">
            มีทั้งหมด <strong><?= count($rows) ?></strong> หมวดหมู่ • เชื่อมโยงกับตาราง transactions
          </div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr>
              <th style="width: 80px;">รหัส</th>
              <th>ชื่อหมวดหมู่</th>
              <th>ประเภท</th>
              <th class="text-end">จำนวนรายการที่ใช้</th>
              <th class="text-center" style="width: 90px;">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($rows as $row): ?>
              <tr>
                <td>
                  <span class="text-muted fw-bold">#<?= (int)$row['category_id'] ?></span>
                </td>
                <td>
                  <span class="category-pill">
                    <i class="bi bi-bookmark-star text-primary"></i>
                    <strong><?= e($row['category_name']) ?></strong>
                  </span>
                </td>
                <td>
                  <span class="badge-type <?= $row['transaction_type'] === 'Income' ? 'badge-income' : 'badge-expense' ?>">
                    <i class="bi <?= $row['transaction_type'] === 'Income' ? 'bi-plus' : 'bi-dash' ?>"></i><?= e($row['transaction_type']) ?>
                  </span>
                </td>
                <td class="text-end">
                  <span class="badge bg-light text-dark border px-3 py-2 rounded-pill fw-semibold">
                    <i class="bi bi-receipt me-1 text-muted"></i><?= (int)$row['transaction_count'] ?> รายการ
                  </span>
                </td>
                <td class="text-center">
                  <form class="d-inline" method="post" action="delete_category.php" data-confirm-delete="ยืนยันการลบหมวดหมู่ '<?= e($row['category_name']) ?>'? ข้อมูลหมวดหมู่นี้จะถูกลบออกจากระบบ">
                    <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                    <input type="hidden" name="category_id" value="<?= (int)$row['category_id'] ?>">
                    <button class="action-btn delete-btn" type="submit" title="ลบหมวดหมู่">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
