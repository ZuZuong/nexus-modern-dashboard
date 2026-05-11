import { useState, useMemo } from 'react';

// Hook nhận vào mảng dữ liệu gốc và trường cần tìm kiếm (VD: 'title')
export function useSearch<T>(initialData: T[], searchKey: keyof T) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return initialData;
    
    const query = searchQuery.toLowerCase();

    return initialData
      .filter((item) => String(item[searchKey]).toLowerCase().includes(query))
      .sort((a, b) => {
        const valA = String(a[searchKey]).toLowerCase();
        const valB = String(b[searchKey]).toLowerCase();
        
        // Ưu tiên: Khớp từ trái sang phải (startsWith) lên đầu
        const aStarts = valA.startsWith(query);
        const bStarts = valB.startsWith(query);
        
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return 0;
      });
  }, [initialData, searchQuery, searchKey]);

  return { searchQuery, setSearchQuery, filteredData };
}