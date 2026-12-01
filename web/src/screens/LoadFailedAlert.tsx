const LOAD_FAILED_MESSAGE = "The saved players could not be read from this browser's storage.";

export default function LoadFailedAlert() {
  return <p role="alert" className="text-danger">{LOAD_FAILED_MESSAGE}</p>;
}
