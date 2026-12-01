        </div>
    </main>
</div>

<?php require __DIR__ . '/modals.php'; ?>

<!-- Custom Centered Confirmation Modal Popup -->
<div class="custom-modal-backdrop" id="customConfirmModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="custom-modal-card">
        <div class="modal-icon-wrap danger">
            <i class="bi bi-trash3-fill"></i>
        </div>
        <h4 class="custom-modal-title" id="customModalTitle">ยืนยันการลบรายการ</h4>
        <p class="custom-modal-desc" id="customModalDesc">คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้? ข้อมูลจะถูกลบออกจากฐานข้อมูลอย่างถาวร</p>
        <div class="custom-modal-actions">
            <button type="button" class="btn-modal-cancel" id="customModalCancel">
                <i class="bi bi-x-lg"></i>
                <span>ยกเลิก</span>
            </button>
            <button type="button" class="btn-modal-confirm danger" id="customModalConfirm">
                <i class="bi bi-trash3-fill"></i>
                <span>ยืนยันการลบ</span>
            </button>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="assets/js/script.js"></script>
</body>
</html>
