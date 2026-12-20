import { useEffect } from "react";

export default function FilePreviewModal({ file, onClose }) {
    // Close with the Esc key
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const isImage = file.type.startsWith("image/");

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.8)",
                zIndex: 1000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px"
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "var(--surface)",
                    color: "var(--text)",
                    border: "1px solid var(--border)",
                    width: "100%",
                    maxWidth: "900px",
                    maxHeight: "92vh",
                    display: "flex",
                    flexDirection: "column"
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px 16px",
                        borderBottom: "1px solid var(--border)"
                    }}
                >
                    <strong style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {file.name}
                    </strong>

                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            padding: "6px 12px",
                            cursor: "pointer",
                            background: "var(--surface-2)",
                            color: "var(--text)",
                            border: "1px solid var(--border)"
                        }}
                    >
                        Close
                    </button>
                </div>

                <div style={{ overflow: "auto", flex: 1, padding: "12px" }}>
                    {isImage ? (
                        <img
                            src={file.url}
                            alt={file.name}
                            style={{
                                display: "block",
                                maxWidth: "100%",
                                maxHeight: "78vh",
                                margin: "0 auto"
                            }}
                        />
                    ) : (
                        <iframe
                            src={file.url}
                            title={file.name}
                            style={{
                                width: "100%",
                                height: "78vh",
                                border: "none",
                                background: "#fff"
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}