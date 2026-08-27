import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import EmptyState from "./EmptyState";
import { renderWithProviders } from "../../test/test-utils";

describe("<EmptyState />", () => {
  it("renders title, description and optional action", () => {
    renderWithProviders(
      <EmptyState
        title="Nessun dato trovato"
        description="Prova a modificare i filtri di ricerca"
      />
    );

    expect(screen.getByText("Nessun dato trovato")).toBeInTheDocument();
    expect(screen.getByText("Prova a modificare i filtri di ricerca")).toBeInTheDocument();
  });
});
