import { useRef, useState } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { FileDrop } from "@/shared/ui/controls/FileDrop";
import { Form } from "@/shared/ui/controls/Form";
import { Input } from "@/shared/ui/controls/Input";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Radio } from "@/shared/ui/controls/Radio";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Notification } from "@/shared/ui/feedback/Notification";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileZipper } from "@fortawesome/free-solid-svg-icons";
export function ImportPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [active, over] = useState(false),
    [file, choose] = useState(""),
    [note, message] = useState("");
  const [scope, change] = useState("source");
  function select(f?: File) {
    over(false);
    if (f) {
      choose(f.name);
      message("");
    }
  }
  const valid = /\.zip$/i.test(file);
  return (
    <div className="shell split">
      <div className="stack">
        <h2>Project archive</h2>
        <FileDrop
          aria-label="Archive"
          active={active}
          onDragOver={() => over(true)}
          onDragLeave={() => over(false)}
          onDrop={(e) => select(e.dataTransfer.files[0])}
        >
          <FontAwesomeIcon icon={faFileZipper} />
          <strong>Drop a ZIP file here</strong>
          <Button onClick={() => input.current?.click()}>Choose ZIP</Button>
          <Input
            hidden
            ref={input}
            type="file"
            aria-label="Choose archive"
            accept=".zip"
            onChange={(e) => {
              select(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </FileDrop>
        <Notification tone={file && !valid ? "error" : "notice"}>
          {file ? (valid ? file : "Choose a ZIP archive. Received " + file) : "No file selected"}
        </Notification>
        <p>This preview only displays the file name. It never opens or uploads the archive.</p>
      </div>
      <Form
        className="stack"
        onInput={() => message("")}
        onSubmit={(e) => {
          e.preventDefault();
          message("Settings checked. No project was imported.");
        }}
      >
        <h2>Import settings</h2>
        <label>
          Project name
          <Input name="name" placeholder="storefront" required maxLength={60} />
        </label>
        <label>
          Maximum files
          <NumberField defaultValue={2500} required min={1} max={20000} />
        </label>
        <fieldset>
          <legend>Include</legend>
          <div className="radios">
            {["source", "all"].map((value) => (
              <label key={value}>
                <Radio
                  name="scope"
                  value={value}
                  checked={scope === value}
                  onChange={() => change(value)}
                />
                {value === "source" ? "Source files" : "All files"}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          Notes
          <TextArea name="notes" placeholder="What do you want to trace?" rows={2} />
        </label>
        <Button type="submit" variant="primary">
          Check settings
        </Button>
        {note && <Notification tone="success">{note}</Notification>}
      </Form>
    </div>
  );
}
