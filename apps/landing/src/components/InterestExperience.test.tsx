import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AudienceAction, InterestProvider } from "./InterestExperience";

function TestExperience() {
  return (
    <InterestProvider>
      <AudienceAction role="buyer">Abrir comprador</AudienceAction>
      <AudienceAction role="seller">Abrir vendedor</AudienceAction>
    </InterestProvider>
  );
}

describe("InterestExperience", () => {
  it("valida localmente, confirma y se reinicia al cerrar", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<TestExperience />);

    await user.click(screen.getByRole("button", { name: "Abrir comprador" }));
    expect(screen.getByRole("radio", { name: "Comprar" })).toBeChecked();

    await user.type(screen.getByLabelText("Correo electrónico"), "correo-invalido");
    await user.click(screen.getByRole("button", { name: "Registrar interés" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Ingresá un correo electrónico válido.");

    await user.clear(screen.getByLabelText("Correo electrónico"));
    await user.type(screen.getByLabelText("Correo electrónico"), "hola@nomi.test");
    await user.click(screen.getByRole("button", { name: "Registrar interés" }));
    expect(screen.getByRole("heading", { name: "Gracias por ayudarnos a imaginarlo." })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Entendido" }));
    await user.click(screen.getByRole("button", { name: "Abrir vendedor" }));
    expect(screen.getByRole("radio", { name: "Vender" })).toBeChecked();
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fetchSpy.mockRestore();
  });

  it("cierra con el botón y devuelve el foco al CTA", async () => {
    const user = userEvent.setup();
    render(<TestExperience />);
    const trigger = screen.getByRole("button", { name: "Abrir vendedor" });

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Cerrar" }));

    expect(trigger).toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mantiene el modal abierto al cambiar de audiencia", async () => {
    const user = userEvent.setup();
    render(<TestExperience />);

    await user.click(screen.getByRole("button", { name: "Abrir comprador" }));
    await user.click(screen.getByRole("radio", { name: "Vender" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Vender" })).toBeChecked();
  });
});
