const mongoose = require('mongoose');
const User = require('../models/User');

const toAddress = (address) => ({
  id: address._id.toString(),
  fullName: address.fullName,
  phone: address.phone,
  address: address.address,
  city: address.city,
  state: address.state,
  pincode: address.pincode,
  isDefault: address.isDefault
});

const toProfile = (user) => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  phone: user.phone || '',
  addresses: user.addresses.map(toAddress)
});

const getUser = (userId) => User.findById(userId);

const getProfile = async (req, res) => {
  try {
    const user = await getUser(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    return res.status(200).json(toProfile(user));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load profile', error: error.message });
  }
};

const getAddresses = async (req, res) => {
  try {
    const user = await getUser(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    return res.status(200).json(user.addresses.map(toAddress));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load addresses', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, phone } = req.body;
    const update = {};
    if (typeof fullName === 'string' && fullName.trim()) update.fullName = fullName.trim();
    if (typeof phone === 'string') update.phone = phone.trim();
    const user = await User.findByIdAndUpdate(req.user.userId, update, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    return res.status(200).json(toProfile(user));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update profile', error: error.message });
  }
};

const addAddress = async (req, res) => {
  try {
    const { fullName, phone, address, city, state, pincode, isDefault } = req.body;
    if (![fullName, phone, address, city, state, pincode].every((field) => typeof field === 'string' && field.trim())) {
      return res.status(400).json({ message: 'All address fields are required' });
    }
    const user = await getUser(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    const makeDefault = Boolean(isDefault) || !user.addresses.length;
    if (makeDefault) user.addresses.forEach((item) => { item.isDefault = false; });
    user.addresses.push({ fullName, phone, address, city, state, pincode, isDefault: makeDefault });
    await user.save();
    return res.status(201).json(toAddress(user.addresses[user.addresses.length - 1]));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to save address', error: error.message });
  }
};

const updateAddress = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.addressId)) return res.status(404).json({ message: 'Address not found' });
    const user = await getUser(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    const address = user.addresses.id(req.params.addressId);
    if (!address) return res.status(404).json({ message: 'Address not found' });
    const fields = ['fullName', 'phone', 'address', 'city', 'state', 'pincode'];
    fields.forEach((field) => {
      if (typeof req.body[field] === 'string' && req.body[field].trim()) address[field] = req.body[field].trim();
    });
    if (req.body.isDefault === true) {
      user.addresses.forEach((item) => { item.isDefault = false; });
      address.isDefault = true;
    }
    await user.save();
    return res.status(200).json(toAddress(address));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update address', error: error.message });
  }
};

const deleteAddress = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.addressId)) return res.status(404).json({ message: 'Address not found' });
    const user = await getUser(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    const address = user.addresses.id(req.params.addressId);
    if (!address) return res.status(404).json({ message: 'Address not found' });
    const wasDefault = address.isDefault;
    user.addresses.pull(req.params.addressId);
    if (wasDefault && user.addresses.length) user.addresses[0].isDefault = true;
    await user.save();
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete address', error: error.message });
  }
};

module.exports = { getProfile, getAddresses, updateProfile, addAddress, updateAddress, deleteAddress };
