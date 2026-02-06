<ServiceCard
  key={service._id}
  service={service}
  onDelete={(id) =>
    setServices(services.filter((s) => s._id !== id))
  }
/>
