import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../../../services/api';
import { useCurrency } from '../../../context/CurrencyContext';
import ConfirmationDialog from '../../../components/ConfirmationDialog/ConfirmationDialog';
import './Products.css';

interface Product {
  _id: string;
  name: string;
  sku: string;
  brand: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  stockQuantity: number;
  category: string;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  inStock: boolean;
  featured: boolean;
  onSale: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProductFormData {
  name: string;
  sku: string;
  brand: string;
  price: number;
  originalPrice: number;
  discount: number;
  stockQuantity: number;
  category: string;
  description: string;
  sizes: string[];
  colors: string[];
  isFeatured: boolean;
  isOnSale: boolean;
  images: File[];
  existingImages: string[];
}

const Products: React.FC = () => {
  const { formatPrice } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    sku: '',
    brand: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    stockQuantity: 0,
    category: '',
    description: '',
    sizes: [],
    colors: [],
    isFeatured: false,
    isOnSale: false,
    images: [],
    existingImages: []
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Confirmation dialog state
  const [confirmationDialog, setConfirmationDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info' as 'success' | 'warning' | 'info' | 'danger',
    confirmText: 'Yes',
    cancelText: 'No',
    autoHide: false,
    autoHideDelay: 4000,
    hideButtons: false,
    onConfirm: () => {},
    onCancel: () => {}
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [currentPage, searchTerm]);

  // Update URL when page or search changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (currentPage > 1) params.set('page', currentPage.toString());
    
    setSearchParams(params, { replace: true });
  }, [currentPage, searchTerm, setSearchParams]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProducts({
        page: currentPage,
        limit: 10,
        search: searchTerm
      });
      setProducts(response.data.data);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await productAPI.getCategories();
      console.log('📂 Categories response:', response.data);
      
      // The server returns an object with categories, brands, and subcategories
      const categoriesData = response.data?.data?.categories || [];
      if (Array.isArray(categoriesData) && categoriesData.length > 0) {
        setCategories(categoriesData);
        console.log('✅ Categories loaded:', categoriesData);
      } else {
        console.warn('⚠️ Categories data is not an array or empty:', categoriesData);
        // Fallback categories if database is empty
        setCategories(['men', 'women', 'kids', 'accessories', 'sale']);
      }
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      // Use fallback categories if API fails
      setCategories(['men', 'women', 'kids', 'accessories', 'sale']);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.sku.trim()) errors.sku = 'SKU is required';
    if (!formData.brand.trim()) errors.brand = 'Brand is required';
    if (formData.price <= 0) errors.price = 'Price must be greater than 0';
    if (formData.stockQuantity < 0) errors.stockQuantity = 'Stock quantity cannot be negative';
    if (!formData.category) errors.category = 'Category is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (formData.sizes.length === 0) errors.sizes = 'At least one size is required';
    if (formData.colors.length === 0) errors.colors = 'At least one color is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      const numValue = value === '' ? 0 : parseFloat(value) || 0;
      setFormData(prev => ({ ...prev, [name]: numValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value || '' }));
    }
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleArrayChange = (field: 'sizes' | 'colors', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({ ...prev, images: files }));
  };

  const handleRemoveExistingImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, i) => i !== index)
    }));
  };

  const handleSetMainImage = (index: number) => {
    setFormData(prev => {
      const newImages = [...prev.existingImages];
      // Move the selected image to the front
      const [selectedImage] = newImages.splice(index, 1);
      newImages.unshift(selectedImage);
      return {
        ...prev,
        existingImages: newImages
      };
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (dragIndex === dropIndex) return;
    
    setFormData(prev => {
      const newImages = [...prev.existingImages];
      const [draggedImage] = newImages.splice(dragIndex, 1);
      newImages.splice(dropIndex, 0, draggedImage);
      
      return {
        ...prev,
        existingImages: newImages
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Show confirmation dialog
    setConfirmationDialog({
      isOpen: true,
      title: editingProduct ? 'Update Product' : 'Create Product',
      message: editingProduct 
        ? 'Are you sure you want to update this product?'
        : 'Are you sure you want to create this new product?',
      type: 'info',
      confirmText: 'Yes',
      cancelText: 'No',
      autoHide: false,
      autoHideDelay: 4000,
      hideButtons: false,
      onConfirm: async () => {
        setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
        await performSubmit();
      },
      onCancel: () => {
        setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const performSubmit = async () => {
    try {
      setLoading(true);
      const formDataToSend = new FormData();
      
      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'images') {
          // Handle images separately
          value.forEach((file: File, index: number) => {
            formDataToSend.append(`images`, file);
          });
        } else if (key === 'existingImages') {
          // Send existing images as JSON
          formDataToSend.append('existingImages', JSON.stringify(value));
        } else if (key === 'isFeatured') {
          // Map isFeatured to featured for backend
          formDataToSend.append('featured', value.toString());
        } else if (key === 'isOnSale') {
          // Map isOnSale to onSale for backend
          formDataToSend.append('onSale', value.toString());
        } else if (Array.isArray(value)) {
          formDataToSend.append(key, JSON.stringify(value));
        } else {
          formDataToSend.append(key, value.toString());
        }
      });

      if (editingProduct) {
        await productAPI.updateProduct(editingProduct._id, formDataToSend);
        // Show success message
        setError('');
        setConfirmationDialog({
          isOpen: true,
          title: 'Success',
          message: 'Product updated successfully!',
          type: 'success',
          confirmText: 'OK',
          cancelText: 'OK',
          autoHide: true,
          autoHideDelay: 4000,
          hideButtons: true,
          onConfirm: () => {
            setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            setShowForm(false);
            setEditingProduct(null);
            resetForm();
            fetchProducts();
          },
          onCancel: () => {
            setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            setShowForm(false);
            setEditingProduct(null);
            resetForm();
            fetchProducts();
          }
        });
      } else {
        await productAPI.createProduct(formDataToSend);
        // Show success message
        setError('');
        setConfirmationDialog({
          isOpen: true,
          title: 'Success',
          message: 'Product created successfully!',
          type: 'success',
          confirmText: 'OK',
          cancelText: 'OK',
          autoHide: true,
          autoHideDelay: 4000,
          hideButtons: true,
          onConfirm: () => {
            setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            setShowForm(false);
            setEditingProduct(null);
            resetForm();
            fetchProducts();
          },
          onCancel: () => {
            setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            setShowForm(false);
            setEditingProduct(null);
            resetForm();
            fetchProducts();
          }
        });
      }
    } catch (error: any) {
      console.error('❌ Error saving product:', error);
      setError(error.response?.data?.message || 'Failed to save product');
      setConfirmationDialog({
        isOpen: true,
        title: 'Error',
        message: error.response?.data?.message || 'Failed to save product',
        type: 'danger',
        confirmText: 'OK',
        cancelText: 'OK',
        autoHide: false,
        autoHideDelay: 4000,
        hideButtons: false,
        onConfirm: () => {
          setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
        },
        onCancel: () => {
          setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    console.log('✏️ Editing product:', product);
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      brand: product.brand || '',
      price: product.price || 0,
      originalPrice: product.originalPrice || 0,
      discount: product.discount || 0,
      stockQuantity: product.stockQuantity || 0,
      category: product.category || '',
      description: product.description || '',
      sizes: product.sizes || [],
      colors: product.colors || [],
      isFeatured: product.featured || false,
      isOnSale: product.onSale || false,
      images: [],
      existingImages: product.images || []
    });
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    setConfirmationDialog({
      isOpen: true,
      title: 'Delete Product',
      message: 'Are you sure you want to delete this product? This action cannot be undone.',
      type: 'danger',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      autoHide: false,
      autoHideDelay: 4000,
      hideButtons: false,
      onConfirm: async () => {
        setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
        try {
          console.log('🗑️ Deleting product:', productId);
          await productAPI.deleteProduct(productId);
          console.log('✅ Product deleted successfully');
          setConfirmationDialog({
            isOpen: true,
            title: 'Success',
            message: 'Product deleted successfully!',
            type: 'success',
            confirmText: 'OK',
            cancelText: 'OK',
            autoHide: true,
            autoHideDelay: 4000,
            hideButtons: true,
            onConfirm: () => {
              setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
              fetchProducts();
            },
            onCancel: () => {
              setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
              fetchProducts();
            }
          });
        } catch (error: any) {
          console.error('❌ Error deleting product:', error);
          setError(error.response?.data?.message || 'Failed to delete product');
          setConfirmationDialog({
            isOpen: true,
            title: 'Error',
            message: error.response?.data?.message || 'Failed to delete product',
            type: 'danger',
            confirmText: 'OK',
            cancelText: 'OK',
            autoHide: false,
            autoHideDelay: 4000,
            hideButtons: false,
            onConfirm: () => {
              setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            },
            onCancel: () => {
              setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
            }
          });
        }
      },
      onCancel: () => {
        setConfirmationDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      brand: '',
      price: 0,
      originalPrice: 0,
      discount: 0,
      stockQuantity: 0,
      category: '',
      description: '',
      sizes: [],
      colors: [],
      isFeatured: false,
      isOnSale: false,
      images: [],
      existingImages: []
    });
    setFormErrors({});
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
    resetForm();
  };

  const availableSizes = ['7', '8', '9', '10', '11', '12'];
  const availableColors = ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Gray', 'Brown'];

  return (
    <div className="products-management">
      <div className="products-header">
        <h2 className="section-title">Products Management</h2>
        
        <div className="products-actions">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Add New Product
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      {showForm && (
        <div className="product-form-modal">
          <div className="form-container">
            <div className="form-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={handleCancel} className="close-btn">×</button>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name" className="form-label">Product Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.name ? 'error' : ''}`}
                    placeholder="Enter product name"
                  />
                  {formErrors.name && <span className="error-text">{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="sku" className="form-label">SKU *</label>
                  <input
                    type="text"
                    id="sku"
                    name="sku"
                    value={formData.sku}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.sku ? 'error' : ''}`}
                    placeholder="Enter SKU"
                  />
                  {formErrors.sku && <span className="error-text">{formErrors.sku}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="brand" className="form-label">Brand *</label>
                  <input
                    type="text"
                    id="brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.brand ? 'error' : ''}`}
                    placeholder="Enter brand"
                  />
                  {formErrors.brand && <span className="error-text">{formErrors.brand}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="category" className="form-label">Category *</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.category ? 'error' : ''}`}
                  >
                    <option value="">Select category</option>
                    {Array.isArray(categories) && categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {formErrors.category && <span className="error-text">{formErrors.category}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price" className="form-label">Price *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.price ? 'error' : ''}`}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                  {formErrors.price && <span className="error-text">{formErrors.price}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="originalPrice" className="form-label">Original Price</label>
                  <input
                    type="number"
                    id="originalPrice"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="discount" className="form-label">Discount (%)</label>
                  <input
                    type="number"
                    id="discount"
                    name="discount"
                    value={formData.discount}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="0"
                    min="0"
                    max="100"
                    step="1"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="stockQuantity" className="form-label">Stock Quantity *</label>
                  <input
                    type="number"
                    id="stockQuantity"
                    name="stockQuantity"
                    value={formData.stockQuantity}
                    onChange={handleInputChange}
                    className={`form-input ${formErrors.stockQuantity ? 'error' : ''}`}
                    placeholder="0"
                    min="0"
                  />
                  {formErrors.stockQuantity && <span className="error-text">{formErrors.stockQuantity}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Images</label>
                  
                  {/* Existing Images */}
                  {formData.existingImages.length > 0 && (
                    <div className="existing-images">
                      <h4>Current Images: <span className="image-help-text">(Drag to reorder, click × to remove, click "Set Main" to set as primary image)</span></h4>
                      <div className="existing-images-grid">
                        {formData.existingImages.map((image, index) => (
                          <div 
                            key={index} 
                            className="existing-image-item"
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, index)}
                          >
                            <img src={image} alt={`Product ${index + 1}`} />
                            <div className="image-actions">
                              {index === 0 && (
                                <div className="main-image-badge">Main</div>
                              )}
                              <button
                                type="button"
                                onClick={() => handleSetMainImage(index)}
                                className="set-main-btn"
                                disabled={index === 0}
                              >
                                {index === 0 ? '✓' : 'Set Main'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveExistingImage(index)}
                                className="remove-image-btn"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* New Images Upload */}
                  <div className="file-input-wrapper">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="file-input"
                      id="product-images"
                    />
                    <label htmlFor="product-images" className="file-input-label">
                      <span className="file-input-text">Add New Images</span>
                      <span className="file-input-button">Browse</span>
                    </label>
                    {formData.images.length > 0 && (
                      <div className="file-selected-count">
                        {formData.images.length} new file(s) selected
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description" className="form-label">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className={`form-input ${formErrors.description ? 'error' : ''}`}
                  placeholder="Enter product description"
                  rows={4}
                />
                {formErrors.description && <span className="error-text">{formErrors.description}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Available Sizes *</label>
                  <div className="checkbox-group">
                    {availableSizes.map(size => (
                      <label key={size} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.sizes.includes(size)}
                          onChange={() => handleArrayChange('sizes', size)}
                        />
                        {size}
                      </label>
                    ))}
                  </div>
                  {formErrors.sizes && <span className="error-text">{formErrors.sizes}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Available Colors *</label>
                  <div className="checkbox-group">
                    {availableColors.map(color => (
                      <label key={color} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.colors.includes(color)}
                          onChange={() => handleArrayChange('colors', color)}
                        />
                        {color}
                      </label>
                    ))}
                  </div>
                  {formErrors.colors && <span className="error-text">{formErrors.colors}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={formData.isFeatured}
                      onChange={handleInputChange}
                    />
                    Featured Product
                  </label>
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isOnSale"
                      checked={formData.isOnSale}
                      onChange={handleInputChange}
                    />
                    On Sale
                  </label>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleCancel} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="products-table">
        <div className="table-header">
          <div className="table-cell">Image</div>
          <div className="table-cell">Name</div>
          <div className="table-cell">SKU</div>
          <div className="table-cell">Brand</div>
          <div className="table-cell">Price</div>
          <div className="table-cell">Stock</div>
          <div className="table-cell">Category</div>
          <div className="table-cell">Status</div>
          <div className="table-cell">Actions</div>
        </div>

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="no-data">No products found</div>
        ) : (
          products.map(product => (
            <div key={product._id} className="table-row">
              <div className="table-cell">
                <div className="product-image">
                  {product.images && product.images.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
              </div>
              
              <div className="table-cell">
                <div className="product-name">{product.name}</div>
                {product.featured && <span className="badge featured">Featured</span>}
                {product.onSale && <span className="badge sale">Sale</span>}
              </div>
              
              <div className="table-cell">{product.sku}</div>
              <div className="table-cell">{product.brand}</div>
              
              <div className="table-cell">
                <div className="price-info">
                  <div className="current-price">{formatPrice(product.price)}</div>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="original-price">{formatPrice(product.originalPrice)}</div>
                  )}
                </div>
              </div>
              
              <div className="table-cell">
                <div className={`stock-info ${product.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {product.stockQuantity} units
                </div>
              </div>
              
              <div className="table-cell">{product.category}</div>
              
              <div className="table-cell">
                <div className={`status ${product.inStock ? 'active' : 'inactive'}`}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </div>
              </div>
              
              <div className="table-cell">
                <div className="action-buttons">
                  <button 
                    onClick={() => handleEdit(product)}
                    className="btn btn-sm btn-outline"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(product._id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => {
              const newPage = Math.max(1, currentPage - 1);
              setCurrentPage(newPage);
            }}
            disabled={currentPage === 1}
            className="btn btn-outline"
          >
            Previous
          </button>
          
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          
          {/* Page Numbers */}
          <div className="page-numbers">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`page-number ${currentPage === pageNum ? 'active' : ''}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button 
            onClick={() => {
              const newPage = Math.min(totalPages, currentPage + 1);
              setCurrentPage(newPage);
            }}
            disabled={currentPage === totalPages}
            className="btn btn-outline"
          >
            Next
          </button>
        </div>
      )}
      
      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmationDialog.isOpen}
        title={confirmationDialog.title}
        message={confirmationDialog.message}
        type={confirmationDialog.type}
        confirmText={confirmationDialog.confirmText}
        cancelText={confirmationDialog.cancelText}
        autoHide={confirmationDialog.autoHide}
        autoHideDelay={confirmationDialog.autoHideDelay}
        hideButtons={confirmationDialog.hideButtons}
        onConfirm={confirmationDialog.onConfirm}
        onCancel={confirmationDialog.onCancel}
      />
    </div>
  );
};

export default Products;

