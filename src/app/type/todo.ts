// type/todo.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high'; // เพิ่มระดับความสำคัญ
  isPinned: boolean;                  // เพิ่มการปักหมุด
  image?: string;                     // เก็บ Base64 ของรูปภาพ
}