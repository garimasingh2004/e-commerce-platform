const mongoose = require('mongoose');
const { getEmbedding } = require('../services/ai/embeddingService');

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    String,
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: String,
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price:       { type: Number, required: true, min: 0 },
  category:    { type: String, required: true },
  brand:       String,
  images:      [String],
  stock:       { type: Number, default: 0, min: 0 },
  reviews:     [reviewSchema],
  ratings:     { type: Number, default: 0 },
  numReviews:  { type: Number, default: 0 },
  embedding:   [Number],   // AI recommendation vector
  featured:    { type: Boolean, default: false },
}, { timestamps: true });

// Full-text search index
productSchema.index({ name: 'text', description: 'text', category: 'text' });

// Auto-generate embedding when product is saved
productSchema.post('save', async function () {
  if (this.isModified('name') || this.isModified('description') || !this.embedding?.length) {
    try {
      const text = `${this.name} ${this.description} ${this.category} ${this.brand || ''}`;
      const embedding = await getEmbedding(text);
      await mongoose.model('Product').findByIdAndUpdate(this._id, { embedding });
    } catch (err) {
      console.error('Embedding generation failed:', err.message);
    }
  }
});

module.exports = mongoose.model('Product', productSchema);
