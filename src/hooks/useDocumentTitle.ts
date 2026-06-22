import { useEffect } from "react"

const DEFAULT_TITLE = "Focus — Todo & Pomodoro"

/**
 * แสดงเวลาที่เหลือบน browser tab title ตอน timer ทำงาน
 * (เช่น "24:35 — Focus") เพื่อให้เห็นเวลาแม้สลับไปแท็บอื่น
 * คืนค่าเป็นชื่อแอปเดิมเมื่อ active = false หรือตอน unmount
 *
 * @param active แสดงเวลาบน title หรือไม่ (timer กำลังเดิน)
 * @param text   ข้อความเวลาที่จะแสดง (เช่น "24:35 — Focus")
 */
export function useDocumentTitle(active: boolean, text: string): void {
  useEffect(() => {
    document.title = active ? text : DEFAULT_TITLE
  }, [active, text])

  // คืนค่าชื่อเดิมเสมอเมื่อ component หาย (ปิด modal)
  useEffect(
    () => () => {
      document.title = DEFAULT_TITLE
    },
    [],
  )
}
