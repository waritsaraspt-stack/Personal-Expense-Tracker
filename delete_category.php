<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    redirect('categories.php');
}

verify_csrf();

$id = filter_input(INPUT_POST, 'category_id', FILTER_VALIDATE_INT);
if (!$id) {
    flash('error', 'รหัสหมวดหมู่ไม่ถูกต้อง');
    redirect('categories.php');
}

// Check if category exists
$checkCat = $pdo->prepare("SELECT category_name FROM categories WHERE category_id = ?");
$checkCat->execute([$id]);
$category = $checkCat->fetch();

if (!$category) {
    flash('error', 'ไม่พบหมวดหมู่ที่ต้องการลบ');
    redirect('categories.php');
}

// Check if there are transactions using this category
$countStmt = $pdo->prepare("SELECT COUNT(*) AS total FROM transactions WHERE category_id = ?");
$countStmt->execute([$id]);
$transCount = (int)$countStmt->fetch()['total'];

if ($transCount > 0) {
    flash('error', 'ไม่สามารถลบหมวดหมู่ "' . $category['category_name'] . '" ได้ เนื่องจากมีรายการบันทึกใช้งานอยู่ ' . $transCount . ' รายการ กรุณาลบหรือเปลี่ยนหมวดหมู่ของรายการเหล่านั้นก่อน');
    redirect('categories.php');
}

// Safe to delete
$stmt = $pdo->prepare("DELETE FROM categories WHERE category_id = ?");
$stmt->execute([$id]);

flash('success', 'ลบหมวดหมู่ "' . $category['category_name'] . '" เรียบร้อยแล้ว');
redirect('categories.php');
