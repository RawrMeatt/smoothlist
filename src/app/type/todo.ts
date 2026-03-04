export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string; // เพิ่มฟิลด์วันที่ (เป็น Optional เพราะบางงานอาจไม่มีกำหนดส่ง)
}