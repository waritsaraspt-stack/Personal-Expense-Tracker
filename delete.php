<?php
declare(strict_types=1);
require __DIR__ . '/config/database.php';
require __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') redirect('transactions.php');
verify_csrf();
$id = filter_input(INPUT_POST, 'transaction_id', FILTER_VALIDATE_INT);
if (!$id) { flash('error', 'รหัสรายการไม่ถูกต้อง'); redirect('transactions.php'); }
$stmt = $pdo->prepare("DELETE FROM transactions WHERE transaction_id = ?");
$stmt->execute([$id]);
flash('success', $stmt->rowCount() ? 'ลบ Transaction เรียบร้อยแล้ว' : 'ไม่พบรายการที่ต้องการลบ');
redirect('transactions.php');
