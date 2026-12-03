import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useContexts';
import { slugify } from '../utils/formatters';
import ShopPage from './ShopPage';
import { EmptyState } from '../components/ui/States';

export default function CategoryPage() {
  const { slug } = useParams();
  const { categories, loading } = useCatalog();

  const category = useMemo(() => {
    return categories.find(
      (cat) => cat._id === slug || slugify(cat.name) === slug
    );
  }, [categories, slug]);

  if (!loading && !category) {
    return (
      <section className="em-section">
        <div className="em-container">
          <EmptyState
            title="Category not found"
            message="This category does not exist or may have been deactivated."
            actionLabel="Browse all products"
            actionTo="/shop"
          />
        </div>
      </section>
    );
  }

  return (
    <ShopPage
      key={category?._id || slug}
      lockedCategory={category || { _id: slug, name: slug }}
      pageTitle={category?.name || 'Category'}
      pageDescription={category?.description || ''}
    />
  );
}
