import React, { useState, useEffect } from "react";

// --- Types ---
interface Book {
  id: string;
  title: string;
  image: string;
  author: string;
}

interface DynamicSection {
  sourceId: string;
  title: React.ReactNode;
  books: Book[];
}

interface BookCardProps extends Book {
  onHeartClick: (book: Book) => void;
  isLiked: boolean;
}

interface SectionProps {
  title: string | React.ReactNode;
  books: Book[];
  onHeart: (book: Book) => void;
  likedList: Book[];
}

// --- Components ---

const BookCard: React.FC<BookCardProps> = ({ id, title, image, author, onHeartClick, isLiked }) => (
  // FIX 1: 'flex-none' stops stretching. 'w-[200px]' gives a solid book width.
  <div className="flex-none w-[200px] flex flex-col snap-start bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300">
    
    {/* Image Area - Fixed Height */}
    <div className="h-[280px] w-full bg-gray-100 relative overflow-hidden">
      <img
        src={image}
        alt={title}
        // object-cover ensures the image fills the box perfectly
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => { 
          e.currentTarget.src = "https://via.placeholder.com/150x200?text=No+Cover"; 
        }}
      />
    </div>

    {/* Content Area */}
    <div className="p-3 flex flex-col gap-2 bg-white">
       
       {/* 1. Title */}
       <h3 className="text-sm font-bold text-gray-900 leading-tight line-clamp-2" title={title}>
         {title}
       </h3>

       {/* 2. Heart Button (Between Title and Publisher) */}
       <div className="flex items-center justify-start py-1">
          <button 
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              onHeartClick({ id, title, image, author });
            }}
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-all border ${
              isLiked 
                ? 'bg-red-50 text-red-600 border-red-200' 
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <span className={`material-icons-round text-lg ${isLiked ? 'text-red-500' : 'text-gray-400'}`}>
              {isLiked ? 'favorite' : 'favorite_border'}
            </span>
            {isLiked ? 'Saved' : 'Save'}
          </button>
       </div>

       {/* 3. Publisher / Author */}
       <p className="text-xs text-gray-500 truncate border-t border-gray-100 pt-2">
         {author}
       </p>
    </div>
  </div>
);

const Section: React.FC<SectionProps> = ({ title, books, onHeart, likedList }) => {
  if (!books || books.length === 0) return null;
  
  return (
    <section className="mb-12 pl-6 lg:pl-12">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-yellow-500 pl-3">
        {title}
      </h2>
      
      {/* Scroll Container */}
      <div className="flex overflow-x-auto gap-6 pb-6 pt-2 no-scrollbar pr-6 snap-x items-start">
        {books.map((book) => (
          <BookCard 
            key={book.id} 
            {...book}
            onHeartClick={onHeart}
            isLiked={likedList.some(b => b.id === book.id)}
          />
        ))}
      </div>
    </section>
  );
};

// --- Main App ---

export default function App() {
  const [fullTitles, setFullTitles] = useState<Record<string, string>>({});
  const [fullImages, setFullImages] = useState<Record<string, string>>({});
  const [allBookIds, setAllBookIds] = useState<string[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [likedBooks, setLikedBooks] = useState<Book[]>([]); 
  const [dynamicSections, setDynamicSections] = useState<DynamicSection[]>([]); 

  // Load Data
  useEffect(() => {
    async function init() {
      try {
        const titlesRes = await fetch("/book_titles.json");
        const imagesRes = await fetch("/book_images.json");

        if (!titlesRes.ok) throw new Error("Missing JSON files");
        
        const titlesText = await titlesRes.text();
        const safeTitlesText = titlesText.replace(/\bNaN\b/g, "null"); 
        const titlesMap = JSON.parse(safeTitlesText);

        const imagesText = await imagesRes.text();
        const safeImagesText = imagesText.replace(/\bNaN\b/g, "null");
        const imagesMap = JSON.parse(safeImagesText);

        setFullTitles(titlesMap);
        setFullImages(imagesMap);
        setAllBookIds(Object.keys(titlesMap));
        setLoading(false);

      } catch (err: any) {
        setErrorMsg(err.message);
        setLoading(false);
      }
    }
    init();
  }, []);

  const getBooksByIds = (ids: string[]): Book[] => {
    return ids.map(id => ({
      id,
      title: fullTitles[id] || "Unknown Title",
      image: fullImages[id] || "https://via.placeholder.com/150x200?text=No+Cover",
      author: "Classic Title"
    }));
  };

  // Search Logic
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    
    if (q.length > 2) {
      const lowerQ = q.toLowerCase();
      const matchingIds = allBookIds.filter(id => {
        const title = fullTitles[id];
        return title && title.toLowerCase().includes(lowerQ);
      }).slice(0, 10);
      setSearchResults(getBooksByIds(matchingIds));
    } else {
      setSearchResults([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (!searchQuery) return;
      
      const lowerQ = searchQuery.toLowerCase();
      // Searching all 250k IDs
      const matchingIds = allBookIds.filter(id => {
        const title = fullTitles[id];
        return title && title.toLowerCase().includes(lowerQ);
      }).slice(0, 20);

      if (matchingIds.length > 0) {
        const results = getBooksByIds(matchingIds);
        const newSection: DynamicSection = {
            sourceId: `search-${Date.now()}`,
            title: <span>Results for <span className="text-yellow-600 italic">"{searchQuery}"</span></span>,
            books: results
        };
        setDynamicSections(prev => [newSection, ...prev]);
        setSearchResults([]); 
        setSearchQuery("");   
      } else {
        alert("No books found.");
      }
    }
  }

  const toggleHeart = (book: Book) => {
    const isAlreadyLiked = likedBooks.some(b => b.id === book.id);
    if (isAlreadyLiked) {
      setLikedBooks(prev => prev.filter(b => b.id !== book.id));
    } else {
      setLikedBooks(prev => [book, ...prev]);
    }
  };

  // --- RENDER ---

  if (loading) return <div className="h-screen flex items-center justify-center font-sans">Loading Library...</div>;
  if (errorMsg) return <div className="h-screen flex items-center justify-center text-red-600 font-sans">{errorMsg}</div>;

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800">
      
      {/* HEADER: Removed 'fixed', changed to relative so it scrolls away */}
      <div className="w-full bg-white border-b border-gray-200">
        <nav className="max-w-[1600px] mx-auto py-4 px-6 flex items-center gap-2">
          <span className="material-icons-round text-3xl text-yellow-600">auto_stories</span>
          <span className="text-xl font-bold tracking-tight text-gray-900">AIML CIA 3 Component 1</span>
        </nav>
      </div>

      {/* Hero & Search */}
      <header className="px-6 text-center max-w-4xl mx-auto my-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8 text-gray-900">
          A recommendation system for <span className="text-yellow-600 italic font-serif">books</span>.
        </h1>
        
        <div className="relative max-w-xl mx-auto z-40">
          <div className="flex items-center bg-white border-2 border-gray-200 rounded-full shadow-sm focus-within:border-yellow-500 focus-within:ring-4 ring-yellow-500/10 transition-all">
            <span className="material-icons-round ml-4 text-gray-400">search</span>
            <input 
              className="w-full py-3 px-4 bg-transparent outline-none placeholder-gray-400 text-lg" 
              placeholder="Search 250k+ books..." 
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="absolute top-16 left-0 w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden max-h-80 overflow-y-auto text-left z-50">
              {searchResults.map(book => (
                <div 
                  key={book.id}
                  onClick={() => { toggleHeart(book); setSearchQuery(""); setSearchResults([]); }}
                  className="flex items-center gap-4 p-3 hover:bg-yellow-50 cursor-pointer border-b border-gray-50"
                >
                  <img src={book.image} className="w-10 h-14 object-cover flex-shrink-0" alt="" />
                  <span className="font-bold text-sm text-gray-900 truncate">{book.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="pb-24 max-w-[1600px] mx-auto">
        
        {likedBooks.length > 0 && (
           <Section title="Your Favorites" books={likedBooks} onHeart={toggleHeart} likedList={likedBooks} />
        )}

        {dynamicSections.map(s => (
          <Section key={s.sourceId} title={s.title} books={s.books} onHeart={toggleHeart} likedList={likedBooks} />
        ))}

        {allBookIds.length > 0 && (
           <Section 
            title="Popular Titles" 
            books={getBooksByIds(allBookIds.slice(0, 15))} 
            onHeart={toggleHeart} 
            likedList={likedBooks} 
          />
        )}
      </main>
    </div>
  );
}