export const EditModeBanner = () => {
  return (
    <div
      className="fixed top-0 left-0 right-0 border-b border-pink-200 px-4 backdrop-blur-sm"
      style={{
        zIndex: 9998,
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(254, 226, 226, 0.9)', // pink-100 with transparency
      }}
    >
      <p className="text-sm text-pink-800 font-medium">AIQ Editing Mode</p>
    </div>
  );
};
