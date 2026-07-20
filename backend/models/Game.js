const mongoose = require('mongoose');
const slugify = require('slugify');

const gameSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  description: { type: String, default: '' },
  shortDescription: { type: String, default: '' },
  logo: { type: String, default: '' },
  screenshots: [{ type: String }],
  category: { type: String, required: true, index: true },
  tags: [{ type: String, index: true }],
  version: { type: String, default: '1.0' },
  size: { type: String, default: '' },
  downloads: { type: Number, default: 0 },
  rating: { type: Number, default: 4.5, min: 1, max: 5 },
  downloadUrl: { type: String, default: '' },
  referralUrl: { type: String, default: '' },
  bonus: { type: String, default: '' },
  featured: { type: Boolean, default: false, index: true },
  trending: { type: Boolean, default: false, index: true },
  seoTitle: { type: String, default: '' },
  seoDescription: { type: String, default: '' },
  faq: [{
    question: { type: String },
    answer: { type: String }
  }],
  howToDownload: { type: String, default: '' },
  isNewGame: { type: Boolean, default: false },
  isComingSoon: { type: Boolean, default: false },
  releaseDate: { type: Date },
  isActive: { type: Boolean, default: true },
  position: { type: Number, default: 1000, index: true }
}, {
  timestamps: true
});

// Auto-generate slug from title, and always ensure slug is URL-safe
gameSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isModified('slug') || !this.slug) {
    // If slug is provided, slugify it; otherwise generate from title
    const rawSlug = this.slug && this.slug.trim() ? this.slug : this.title;
    this.slug = slugify(rawSlug, { lower: true, strict: true });
  }
  // Auto-generate SEO fields if empty
  if (!this.seoTitle) {
    this.seoTitle = `${this.title} APK Download ${new Date().getFullYear()} ${this.bonus ? '- ' + this.bonus : ''}`.trim();
  }
  if (!this.seoDescription) {
    this.seoDescription = `Download ${this.title} APK latest version ${this.version}. ${this.bonus || ''} ${this.shortDescription}`.trim();
  }
  next();
});

module.exports = mongoose.model('Game', gameSchema);
