import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResearchOffer } from "./ResearchOffer";

const onAccept = vi.fn();
const onDecline = vi.fn();

function renderResearchOffer() {
  const user = userEvent.setup();
  render(<ResearchOffer onAccept={onAccept} onDecline={onDecline} />);
  return { user };
}

describe("ResearchOffer", () => {
  it("is a labelled group that explains what research mode does", () => {
    renderResearchOffer();

    const offer = screen.getByRole("group", { name: "Research this on the web?" });
    expect(offer).toHaveAccessibleDescription(/answers come from web search results/i);
  });

  it("starts research when accepted", async () => {
    const { user } = renderResearchOffer();

    await user.click(screen.getByRole("button", { name: "Start research" }));

    expect(onAccept).toHaveBeenCalledOnce();
    expect(onDecline).not.toHaveBeenCalled();
  });

  it("dismisses the offer when declined", async () => {
    const { user } = renderResearchOffer();

    await user.click(screen.getByRole("button", { name: "Not now" }));

    expect(onDecline).toHaveBeenCalledOnce();
    expect(onAccept).not.toHaveBeenCalled();
  });

  it("can be used with the keyboard", async () => {
    const { user } = renderResearchOffer();

    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");

    expect(onAccept).toHaveBeenCalledOnce();
  });
});
