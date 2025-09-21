const UserProfile = require('../models/UserProfile');

class UserService {
  async getProfile(userId) {
    const user = await UserProfile.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user.toPublicJSON();
  }

  async updateProfile(userId, updateData) {
    const user = await UserProfile.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Update user preferences
    if (updateData.preferences) {
      Object.assign(user.preferences, updateData.preferences);
    }

    // Update onboarding status
    if (updateData.onboarding) {
      Object.assign(user.onboarding, updateData.onboarding);
    }

    await user.save();
    return user.toPublicJSON();
  }

  async getSubscription(userId) {
    const user = await UserProfile.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user.subscription;
  }

  async updateSubscription(userId, subscriptionData) {
    const user = await UserProfile.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    Object.assign(user.subscription, subscriptionData);
    await user.save();
    return user.subscription;
  }
}

module.exports = new UserService();