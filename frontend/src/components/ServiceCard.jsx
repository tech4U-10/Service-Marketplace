import { deleteService } from "../api/services";

const ServiceCard = ({ service, onDelete }) => {
  const handleDelete = async () => {
    if (confirm("Delete this service?")) {
      await deleteService(service._id);
      onDelete(service._id);
    }
  };

  return (
    <div className="border p-4 rounded shadow space-y-2">
      <h2 className="font-bold text-lg">{service.title}</h2>
      <p>{service.category}</p>
      <p className="text-green-600 font-semibold">${service.price}</p>

      <button
        onClick={handleDelete}
        className="bg-red-600 text-white px-3 py-1 rounded"
      >
        Delete
      </button>
    </div>
  );
};

export default ServiceCard;
