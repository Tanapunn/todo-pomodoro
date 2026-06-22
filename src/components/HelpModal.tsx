import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface HelpModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** อธิบาย Pomodoro คืออะไร + วิธีใช้แอป (อ่านจบใน ~30 วินาที) */
export function HelpModal({ open, onOpenChange }: HelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pomodoro คืออะไร? 🍅</DialogTitle>
          <DialogDescription>เทคนิคโฟกัสง่ายๆ อ่านจบใน 30 วินาที</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-sm">
          <p className="text-muted-foreground">
            เทคนิค Pomodoro คือการแบ่งเวลาทำงานเป็นช่วงสั้นๆ เพื่อให้โฟกัสได้นานขึ้น
            โดยไม่หมดไฟ:
          </p>

          <ol className="space-y-2">
            <li className="flex gap-2">
              <span className="font-semibold">1.</span>
              <span>
                <b>โฟกัส 25 นาที</b> — ทำงานชิ้นเดียวอย่างตั้งใจ ไม่วอกแวก
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">2.</span>
              <span>
                <b>พัก 5 นาที</b> — ลุกยืดเส้น พักสายตา
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">3.</span>
              <span>
                ทำซ้ำ ครบ <b>4 รอบ</b> แล้ว <b>พักยาว 15 นาที</b>
              </span>
            </li>
          </ol>

          <div className="border-t pt-3">
            <p className="mb-2 font-medium">วิธีใช้แอปนี้</p>
            <ul className="text-muted-foreground space-y-1.5">
              <li>
                ➕ กดปุ่ม <b>+</b> มุมขวาล่างเพื่อเพิ่มงาน (ตั้งหมวด/ความสำคัญ/แท็กได้)
              </li>
              <li>
                ▶️ กดปุ่ม <b>play</b> บนการ์ดงานเพื่อเริ่มจับเวลา Pomodoro ของงานนั้น
              </li>
              <li>
                ✏️ กด <b>ดินสอ</b> แก้ไขงาน · ✓ กล่องเช็คเพื่อทำเครื่องหมายว่าเสร็จ
              </li>
              <li>
                ⚙️ ตั้งค่าเวลา/เสียงได้ที่ <b>Settings</b> มุมขวาบน
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
