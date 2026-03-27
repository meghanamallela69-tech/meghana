// Simple category test endpoint - add this to categoryRouter.js temporarily for testing
export const testCategories = async (req, res) => {
  try {
    const { Category } = await import('../models/categorySchema.js');
    const { User } = await import('../models/userSchema.js');
    
    // Get all categories without any filtering
    const allCategories = await Category.find().populate('merchant', 'name email role');
    
    // Get all merchants
    const merchants = await User.find({ role: 'merchant' });
    
    return res.status(200).json({
      success: true,
      message: "Category debug info",
      data: {
        totalCategories: allCategories.length,
        categories: allCategories,
        totalMerchants: merchants.length,
        merchants: merchants.map(m => ({ id: m._id, name: m.name, email: m.email }))
      }
    });
  } catch (error) {
    console.error("Test categories error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
