import { useState, useEffect, useOptimistic } from 'react';
import ky from 'ky';

const mapApiToProject = (item: any) => ({
  id: item.id,
  title: item.title,
  category: item.category,
  progress: Math.min(item.stock || 0, 100), 
  members: Math.max(Math.round(item.rating || 1), 1),
  image: item.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000", 
  status: item.stock > 50 ? "Completed" : "In Progress"
});

export function useProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const res: any = await ky.get('https://dummyjson.com/products?limit=6').json();
        const formattedData = res.products.map(mapApiToProject);
        setProjects(formattedData);
      } catch (error) {
        console.error("Lỗi khi kéo data từ API:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const [optimisticProjects, addOptimisticProject] = useOptimistic(
    projects,
    (state, newProject: any) => [newProject, ...state] 
  );

  const createProject = async (formData: FormData, onSuccess: () => void) => {
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const imageFile = formData.get('image') as File; // Lấy file ảnh từ form

    // Xử lý tạo URL ảo cho ảnh vừa upload (nếu có chọn ảnh)
    let imageUrl = "https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=1000&auto=format&fit=crop"; // Ảnh mặc định
    if (imageFile && imageFile.size > 0) {
      imageUrl = URL.createObjectURL(imageFile); // Phép thuật tạo link ảnh local
    }

    const tempProject = {
      id: Date.now(),
      title,
      category,
      progress: 0,
      members: 1,
      image: imageUrl, // Gắn ảnh vào đây
      status: "In Progress"
    };

    addOptimisticProject(tempProject);
    onSuccess();

    try {
      const res: any = await ky.post('https://dummyjson.com/products/add', {
        json: { title, category, stock: 10, rating: 2 }
      }).json();

      // Mẹo: Vì API dummy không lưu ảnh, ta đè lại cái imageUrl local vào response để nó không bị mất ảnh
      const apiProject = mapApiToProject(res);
      apiProject.image = imageUrl; 

      setProjects((prev) => [apiProject, ...prev]);
    } catch (error) {
      console.error("Lỗi tạo project qua API:", error);
    }
  };

  return { projects, isLoading, createProject };
}