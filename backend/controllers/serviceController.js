import Service from "../models/Service.js";

// CREATE a service
export const createService = async (req, res) => {
  const service = await Service.create(req.body);
  res.status(201).json(service);
};

// GET all services (with search)
export const getServices = async (req, res) => {
  const keyword = req.query.search
    ? { title: { $regex: req.query.search, $options: "i" } }
    : {};

  const services = await Service.find({ ...keyword });
  res.json(services);
};

export const deleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};
